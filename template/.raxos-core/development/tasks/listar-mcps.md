# listar-mcps

List currently enabled MCP servers and their available tools.

## Purpose

Display all MCP servers configured in Docker MCP Toolkit with their status and tools.

## Usage

```bash
*listar-mcps
```

## Output

Shows:
- Server name and status (enabled/disabled)
- Available tools per server
- Connection status

## Implementation

Uses Docker MCP Toolkit CLI:
```bash
docker mcp tools ls
```

## Related

- `*adicionar-mcp` - Add new MCP server
- `*remover-mcp` - Remove MCP server
- `*buscar-mcp` - Search MCP catalog
