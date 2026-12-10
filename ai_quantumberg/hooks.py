app_name = "ai_quantumberg"
app_title = "AI Quantumberg"
app_publisher = "Quantumberg"
app_description = "AI agent for Frappe Education (Q agent)"
app_email = "admin@example.com"
app_license = "mit"

after_migrate = [
    "ai_quantumberg.setup.ensure_q_agent_sidebar"
]

before_uninstall = "ai_quantumberg.setup.remove_q_agent_sidebar"

app_include_js = "/assets/ai_quantumberg/js/q_agent_launcher.js?v=20261209m"
boot_session = "ai_quantumberg.permissions.boot_q_agent"

permission_query_conditions = {
    "Q Agent Chat": "ai_quantumberg.permissions.q_agent_chat_query"
}

has_permission = {
    "Q Agent Chat": "ai_quantumberg.permissions.q_agent_chat_has_permission"
}
