export function origemImplantacao(canal: unknown) {
  switch (canal) {
    case "chatgpt": return "plugin_chatgpt";
    case "claude": return "plugin_claude";
    case "instagram": return "instagram";
    default: return "inbound";
  }
}
