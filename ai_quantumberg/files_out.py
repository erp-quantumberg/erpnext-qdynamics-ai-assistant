import csv
import io
import json
import os
import re
from datetime import datetime

import frappe

from ai_quantumberg.qagent_safe import QAgentError

FORMATS = ['pdf', 'docx', 'xlsx', 'csv', 'md', 'txt', 'json']
FORMAT_LIST_MSG = 'I can create PDF, Word (docx), Excel (xlsx), CSV, Markdown, Text and JSON files.'
MAX_CONTENT_CHARS = 200000
MAX_OUTPUT_BYTES = 10 * 1024 * 1024
MAX_ROWS = 5000
MAX_COLS = 50
MAX_FILES_PER_MESSAGE = 5
MAX_FILES_PER_CHAT = 20
MIME = {
    'pdf': 'application/pdf',
    'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'csv': 'text/csv',
    'md': 'text/markdown',
    'txt': 'text/plain',
    'json': 'application/json',
}
PDF_OPTIONS = {
    'page-size': 'A4',
    'margin-top': '15mm',
    'margin-right': '15mm',
    'margin-bottom': '15mm',
    'margin-left': '15mm',
    'encoding': 'UTF-8',
    'disable-javascript': '',
    'disable-local-file-access': '',
    'print-media-type': '',
}


def _cstr(value):
    if value is None:
        return ''
    if isinstance(value, str):
        return value
    return str(value)


def check_format(fmt):
    value = _cstr(fmt).strip().lower().lstrip('.')
    if value not in FORMATS:
        raise QAgentError(FORMAT_LIST_MSG)
    return value


def safe_name(name, fmt):
    fmt = check_format(fmt)
    raw = _cstr(name).replace('\\', '/')
    base = raw.split('/')[-1].strip()
    out = []
    for ch in base:
        if ch.isalnum() or ch in (' ', '-', '_'):
            out.append(ch)
        else:
            out.append('-')
    value = ''.join(out)
    value = re.sub(r'-+', '-', value)
    value = value.strip(' -')
    if len(value) > 80:
        value = value[:80].rstrip(' -')
    if not value:
        value = 'q-agent-' + datetime.now().strftime('%Y%m%d-%H%M')
    return value + '.' + fmt


def _check_content(content):
    text = _cstr(content)
    if len(text) > MAX_CONTENT_CHARS:
        raise QAgentError('That file content is too long. The limit is 200,000 characters.')
    return text


def _table_rows(lines, start):
    header = [c.strip() for c in lines[start].strip().strip('|').split('|')]
    rows = []
    i = start + 2
    while i < len(lines) and lines[i].strip() and '|' in lines[i]:
        rows.append([c.strip() for c in lines[i].strip().strip('|').split('|')])
        i += 1
    return header, rows, i


def _is_table_start(lines, i):
    if i + 1 >= len(lines) or '|' not in lines[i]:
        return False
    sep = lines[i + 1].strip()
    return bool(re.match(r'^\|?[\s:|-]+\|?$', sep)) and '-' in sep


def markdown_tables(text):
    lines = _cstr(text).replace('\r\n', '\n').replace('\r', '\n').split('\n')
    tables = []
    i = 0
    while i < len(lines):
        if _is_table_start(lines, i):
            header, rows, i = _table_rows(lines, i)
            tables.append((header, rows))
            continue
        i += 1
    return tables


def _md_to_html(text):
    import markdown2
    html = markdown2.markdown(
        _cstr(text),
        extras=['fenced-code-blocks', 'tables', 'header-ids'],
        safe_mode='escape',
    )
    html = html.replace('&lt;br&gt;', '<br>').replace('&lt;br/&gt;', '<br>').replace('&lt;br /&gt;', '<br>')
    try:
        from bs4 import BeautifulSoup
        soup = BeautifulSoup(html, 'html.parser')
        for tag in soup(['script', 'style', 'noscript', 'svg', 'iframe', 'form', 'img', 'object', 'embed', 'link']):
            tag.decompose()
        for link in soup.find_all('a'):
            href = _cstr(link.get('href') or '').strip()
            if href.lower().startswith(('javascript:', 'data:', 'file:', 'vbscript:')) or href.startswith('//'):
                link['href'] = '#'
        html = str(soup)
    except Exception:
        html = re.sub(r'<img\b[^>]*>', '', html, flags=re.I)
        html = re.sub(r'<iframe\b[^>]*>.*?</iframe>', '', html, flags=re.I | re.S)
    return html


def _pdf_html(content, title):
    body = _md_to_html(content)
    safe_title = frappe.utils.escape_html(_cstr(title) or 'Q agent')
    return (
        '<!doctype html><html><head><meta charset="utf-8"><title>' + safe_title + '</title>'
        '<style>'
        'body{font-family:"Noto Sans","DejaVu Sans",Arial,sans-serif;font-size:12px;line-height:1.5;color:#222;margin:0;}'
        'h1,h2,h3{color:#453D89;}'
        'table{border-collapse:collapse;width:100%;margin:8px 0;}'
        'th,td{border:1px solid #ccc;padding:5px 6px;text-align:left;vertical-align:top;}'
        'tbody tr:nth-child(even){background:#f7f5fb;}'
        'pre{white-space:pre-wrap;word-wrap:break-word;background:#f6f4fb;padding:8px;border-radius:4px;}'
        'code{font-family:"DejaVu Sans Mono",monospace;}'
        'img{max-width:100%;}'
        '</style></head><body><h1>' + safe_title + '</h1>' + body + '</body></html>'
    )


def _pdf_bytes(content, title):
    from frappe.utils.pdf import get_pdf, get_wkhtmltopdf_version
    try:
        pdf_available = bool(get_wkhtmltopdf_version())
    except Exception:
        pdf_available = False
    if not pdf_available:
        raise QAgentError('PDF export is not available on this server. Try Word.')
    html = _pdf_html(content, title)
    try:
        return get_pdf(html, dict(PDF_OPTIONS))
    except QAgentError:
        raise
    except Exception:
        raise QAgentError('PDF export is not available on this server. Try Word.')


def _inline_runs(paragraph, text):
    pattern = re.compile(r'(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|<br\s*/?>)', re.I)
    pos = 0
    for m in pattern.finditer(text):
        if m.start() > pos:
            paragraph.add_run(text[pos:m.start()])
        token = m.group(0)
        if token.lower().startswith('<br'):
            paragraph.add_run().add_break()
        elif token.startswith('**'):
            paragraph.add_run(token[2:-2]).bold = True
        elif token.startswith('`'):
            paragraph.add_run(token[1:-1]).font.name = 'Consolas'
        elif token.startswith('*'):
            paragraph.add_run(token[1:-1]).italic = True
        else:
            mm = re.match(r'\[([^\]]+)\]\(([^)]+)\)', token)
            paragraph.add_run((mm.group(1) if mm else token) + ' (' + (mm.group(2) if mm else '') + ')')
        pos = m.end()
    if pos < len(text):
        paragraph.add_run(text[pos:])


def _docx_bytes(content, title):
    import docx
    document = docx.Document()
    document.add_heading(_cstr(title) or 'Q agent', level=1)
    lines = _cstr(content).replace('\r\n', '\n').replace('\r', '\n').split('\n')
    i = 0
    while i < len(lines):
        line = lines[i]
        if line.strip().startswith('```'):
            code = []
            i += 1
            while i < len(lines) and not lines[i].strip().startswith('```'):
                code.append(lines[i])
                i += 1
            i += 1
            para = document.add_paragraph()
            run = para.add_run('\n'.join(code))
            run.font.name = 'Consolas'
            run.font.size = docx.shared.Pt(10)
            continue
        if _is_table_start(lines, i):
            header, rows, i = _table_rows(lines, i)
            table = document.add_table(rows=1, cols=len(header))
            table.style = 'Table Grid'
            for c in range(len(header)):
                cell = table.rows[0].cells[c]
                cell.text = header[c]
                for run in cell.paragraphs[0].runs:
                    run.bold = True
            for row in rows:
                cells = table.add_row().cells
                for c in range(min(len(cells), len(row))):
                    cells[c].text = row[c]
            continue
        m = re.match(r'^(#{1,4})\s+(.*)$', line)
        if m:
            document.add_heading(m.group(2), level=len(m.group(1)))
            i += 1
            continue
        if re.match(r'^\s*[-*+]\s+', line):
            _inline_runs(document.add_paragraph(style='List Bullet'), re.sub(r'^\s*[-*+]\s+', '', line))
            i += 1
            continue
        if re.match(r'^\s*\d+\.\s+', line):
            _inline_runs(document.add_paragraph(style='List Number'), re.sub(r'^\s*\d+\.\s+', '', line))
            i += 1
            continue
        if re.match(r'^\s*([-*_])\1\1+\s*$', line):
            i += 1
            continue
        if not line.strip():
            i += 1
            continue
        _inline_runs(document.add_paragraph(), line)
        i += 1
    out = io.BytesIO()
    document.save(out)
    return out.getvalue()


def _is_number(value):
    return bool(re.match(r'^-?(0|[1-9][0-9]*)(\.[0-9]+)?$', _cstr(value).strip()))


def _cell_value(value):
    text = _cstr(value).strip()
    if _is_number(text):
        if '.' in text:
            return float(text)
        return int(text)
    return text


def _check_row_caps(header, rows, check_header=True):
    if check_header and len(header) > MAX_COLS:
        raise QAgentError('That table has too many columns. The limit is 50.')
    for row in rows:
        if len(row) > MAX_COLS:
            raise QAgentError('That table has too many columns. The limit is 50.')
    if len(rows) + (1 if header else 0) > MAX_ROWS:
        raise QAgentError('That table has too many rows. The limit is 5,000 rows.')


def _xlsx_bytes(content, title):
    import openpyxl
    from openpyxl.styles import Font
    from openpyxl.utils import get_column_letter
    tables = markdown_tables(content)
    book = openpyxl.Workbook()
    book.remove(book.active)
    if not tables:
        ws = book.create_sheet('Content')
        lines = _cstr(content).split('\n')
        if len(lines) > MAX_ROWS:
            raise QAgentError('That table has too many rows. The limit is 5,000 rows.')
        for r, line in enumerate(lines, start=1):
            ws.cell(row=r, column=1, value=line)
        ws.freeze_panes = 'A2'
        ws.column_dimensions['A'].width = min(60, max([len(x) for x in lines[:100]] or [10]) + 2)
    for index, table in enumerate(tables):
        header, rows = table
        _check_row_caps(header, rows, check_header=True)
        ws = book.create_sheet('Table ' + str(index + 1))
        cols = len(header)
        for c in range(cols):
            cell = ws.cell(row=1, column=c + 1, value=header[c])
            cell.font = Font(bold=True)
        for r, row in enumerate(rows, start=2):
            for c in range(min(cols, len(row))):
                ws.cell(row=r, column=c + 1, value=_cell_value(row[c]))
        ws.freeze_panes = 'A2'
        for c in range(cols):
            longest = len(_cstr(header[c]))
            for row in rows[:200]:
                if c < len(row):
                    longest = max(longest, len(_cstr(row[c])))
            ws.column_dimensions[get_column_letter(c + 1)].width = min(60, longest + 2)
    out = io.BytesIO()
    book.save(out)
    return out.getvalue()


def _csv_text(content):
    tables = markdown_tables(content)
    if not tables:
        try:
            reader = list(csv.reader(io.StringIO(_cstr(content))))
        except csv.Error:
            raise QAgentError('That CSV content could not be read. Please check it and try again.')
        _check_row_caps([], reader, check_header=False)
        for row in reader:
            if len(row) > MAX_COLS:
                raise QAgentError('That table has too many columns. The limit is 50.')
        return _cstr(content)
    header, rows = tables[0]
    _check_row_caps(header, rows, check_header=True)
    out = io.StringIO()
    writer = csv.writer(out, lineterminator='\n')
    writer.writerow(header)
    for row in rows:
        writer.writerow(row)
    return out.getvalue()


def _txt_text(content):
    text = _cstr(content).replace('\r\n', '\n').replace('\r', '\n')
    lines = text.split('\n')
    out = []
    in_code = False
    for line in lines:
        if line.strip().startswith('```'):
            in_code = not in_code
            continue
        m = re.match(r'^(#{1,6})\s+(.*)$', line)
        if m:
            out.append(m.group(2))
            continue
        if '|' in line and re.match(r'^\s*\|?[\s:|-]+\|?\s*$', line):
            continue
        if '|' in line:
            cells = [c.strip() for c in line.strip().strip('|').split('|')]
            out.append('\t'.join(cells))
            continue
        m = re.match(r'^\s*[-*+]\s+(.*)$', line)
        if m:
            out.append('- ' + m.group(1))
            continue
        m = re.match(r'^\s*\d+[.)]\s+(.*)$', line)
        if m:
            out.append('- ' + m.group(1))
            continue
        line = re.sub(r'\*\*([^*]+)\*\*', r'\1', line)
        line = re.sub(r'\*([^*]+)\*', r'\1', line)
        line = re.sub(r'`([^`]+)`', r'\1', line)
        out.append(line)
    return '\n'.join(out)


def render(fmt, content, title=''):
    fmt = check_format(fmt)
    text = _check_content(content)
    if fmt == 'pdf':
        data = _pdf_bytes(text, title)
    elif fmt == 'docx':
        data = _docx_bytes(text, title)
    elif fmt == 'xlsx':
        data = _xlsx_bytes(text, title)
    elif fmt == 'csv':
        data = _csv_text(text).encode('utf-8-sig')
    elif fmt == 'json':
        try:
            value = json.loads(text)
        except Exception:
            raise QAgentError('That is not valid JSON. Please check the content and try again.')
        data = json.dumps(value, indent=2, ensure_ascii=False).encode('utf-8')
    elif fmt == 'md':
        data = text.encode('utf-8')
    else:
        data = _txt_text(text).encode('utf-8')
    if len(data) > MAX_OUTPUT_BYTES:
        raise QAgentError('That file is too large. The limit is 10 MB.')
    return data, MIME.get(fmt, 'application/octet-stream')


def _chat_file_total(chat_doc):
    total = 0
    try:
        messages = json.loads(chat_doc.messages or '[]')
    except Exception:
        messages = []
    if isinstance(messages, list):
        for m in messages:
            files = m.get('files') if isinstance(m, dict) else None
            if isinstance(files, list):
                total += len(files)
    return total + len(getattr(chat_doc, '_qagent_turn_files', []) or [])


def save_file(chat_doc, name, data, fmt):
    fmt = check_format(fmt)
    owner = getattr(chat_doc, 'owner', None) or frappe.session.user
    if owner != frappe.session.user:
        frappe.throw('You do not have access to this chat.', frappe.PermissionError)
    turn_files = getattr(chat_doc, '_qagent_turn_files', None)
    if turn_files is None:
        turn_files = []
        chat_doc._qagent_turn_files = turn_files
    if len(turn_files) >= MAX_FILES_PER_MESSAGE:
        raise QAgentError('You can create at most 5 files per message.')
    if _chat_file_total(chat_doc) >= MAX_FILES_PER_CHAT:
        raise QAgentError('You can create at most 20 files in one chat.')
    if len(data) > MAX_OUTPUT_BYTES:
        raise QAgentError('That file is too large. The limit is 10 MB.')
    file_doc = frappe.get_doc({
        'doctype': 'File',
        'file_name': name,
        'attached_to_doctype': 'Q Agent Chat',
        'attached_to_name': chat_doc.name,
        'is_private': 1,
        'content': data,
    })
    file_doc.insert()
    info = {
        'id': file_doc.name,
        'name': file_doc.file_name or name,
        'size': int(file_doc.file_size or len(data)),
        'fmt': fmt,
        'mime': MIME.get(fmt, 'application/octet-stream'),
    }
    turn_files.append(info)
    return info


def create_file(chat_doc, args):
    args = args or {}
    fmt = check_format(args.get('format') or args.get('fmt') or '')
    filename = safe_name(args.get('filename') or args.get('name') or 'q-agent', fmt)
    title = _cstr(args.get('title') or '')
    content = args.get('content')
    if content is None:
        raise QAgentError('File content is required.')
    data, _mime = render(fmt, content, title)
    info = save_file(chat_doc, filename, data, fmt)
    return {
        'ok': True,
        'name': info['name'],
        'size': info['size'],
        'note': 'A download card is shown to the user. Do not repeat the content.',
    }


def _has_markdown_table(content):
    return bool(markdown_tables(content))


def export_message(chat_doc, index, fmt):
    fmt = check_format(fmt)
    try:
        index = int(index)
    except Exception:
        raise QAgentError('That message was not found.')
    messages = []
    try:
        messages = json.loads(chat_doc.messages or '[]')
    except Exception:
        messages = []
    if not isinstance(messages, list) or index < 0 or index >= len(messages):
        raise QAgentError('That message was not found.')
    message = messages[index]
    if not isinstance(message, dict) or message.get('role') != 'assistant':
        raise QAgentError('Only Q agent replies can be downloaded.')
    content = _cstr(message.get('content') or '')
    if not content.strip():
        raise QAgentError('That message has no content to download.')
    if fmt in ('xlsx', 'csv') and not _has_markdown_table(content):
        raise QAgentError('That message has no table to export.')
    title = _cstr(message.get('title') or chat_doc.title or 'Q agent')
    data, _mime = render(fmt, content, title)
    name = safe_name(title, fmt)
    info = save_file(chat_doc, name, data, fmt)
    return info


def file_download(file_id):
    name = _cstr(file_id).strip()
    if not name or not frappe.db.exists('File', name):
        raise QAgentError('That file was not found.')
    file_doc = frappe.get_doc('File', name)
    if file_doc.attached_to_doctype != 'Q Agent Chat' or not file_doc.attached_to_name:
        raise QAgentError('That file was not found.')
    if not frappe.db.exists('Q Agent Chat', file_doc.attached_to_name):
        raise QAgentError('That file was not found.')
    owner = frappe.db.get_value('Q Agent Chat', file_doc.attached_to_name, 'owner')
    if owner != frappe.session.user:
        frappe.throw('You do not have access to this file.', frappe.PermissionError)
    try:
        content = file_doc.get_content()
    except Exception:
        raise QAgentError('That file could not be read.')
    if isinstance(content, str):
        content = content.encode('utf-8')
    return {'name': file_doc.file_name or os.path.basename(file_doc.file_url or 'file'), 'content': content}
