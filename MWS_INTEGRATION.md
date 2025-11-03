# MultiWikiServer (MWS) Integration Analysis

## Overview

MultiWikiServer (MWS) is a server-based TiddlyWiki implementation that provides advanced features for multi-user, multi-wiki scenarios. This document analyzes potential integration opportunities with our MCP server.

## MWS Capabilities

Based on research from https://mws.tiddlywiki.com/ and https://github.com/TiddlyWiki/MultiWikiServer:

- **Multi-user support**: Multiple users can collaborate on wikis
- **Access Control Lists (ACL)**: Fine-grained permissions and roles
- **Database backing**: Uses Prisma ORM for flexible database support
- **OAuth integration**: Third-party authentication support
- **Plugin system**: Extensible architecture with hooks and routes
- **Bag & Recipe system**: Advanced content organization
- **RESTful API**: HTTP endpoints for programmatic access

## Current MCP Server vs MWS

| Feature | Current MCP Server | MWS |
|---------|-------------------|-----|
| Wiki creation | ✅ Local file-based | ✅ Database-backed |
| Tiddler CRUD | ✅ File operations | ✅ API endpoints |
| Multi-user | ❌ Single user | ✅ Multiple users |
| Authentication | ❌ None | ✅ OAuth + passwords |
| Permissions | ❌ File system only | ✅ ACL system |
| Web interface | ❌ Export only | ✅ Full web UI |
| Real-time collaboration | ❌ No | ✅ Yes |

## Integration Approaches

### 1. Hybrid Mode
- Keep current file-based approach for personal wikis
- Add MWS integration for collaborative scenarios
- Allow users to choose the backend

### 2. MWS Client Mode
- Transform MCP server into an MWS client
- Use MWS HTTP API instead of direct file operations
- Provide same MCP interface with MWS backend

### 3. Bridge Mode
- Support both local and MWS wikis
- Allow migration between modes
- Unified MCP interface for both backends

## Potential MCP Server Enhancements

### New Tools for MWS Integration

1. **connect_mws_server**
   - Connect to a MultiWikiServer instance
   - Handle authentication
   - Store connection details

2. **create_collaborative_wiki**
   - Create wikis on MWS server
   - Set up initial permissions
   - Configure access controls

3. **manage_wiki_permissions**
   - Add/remove users from wikis
   - Set role-based permissions
   - Configure ACL rules

4. **sync_with_mws**
   - Sync local wikis to MWS
   - Bidirectional synchronization
   - Conflict resolution

### Enhanced User Management

```typescript
interface MWSUser {
  username: string;
  email: string;
  roles: string[];
  permissions: string[];
}

interface WikiPermissions {
  wikiId: string;
  users: Record<string, string[]>; // username -> permissions
  roles: Record<string, string[]>; // role -> permissions
}
```

## Implementation Considerations

### Security
- MWS is noted as "security is still a dumpster fire"
- Careful evaluation needed for production use
- May be suitable for development/internal use

### API Compatibility
- TiddlyWeb HTTP API compatibility
- REST endpoints for CRUD operations
- JSON-based tiddler format

### Authentication Flow
- OAuth provider integration
- Token management in MCP server
- Secure credential storage

## Recommended Next Steps

1. **Evaluate MWS Stability**: Test current MWS version for stability and security
2. **API Documentation**: Deep dive into MWS HTTP API endpoints
3. **Prototype Integration**: Build minimal MWS client functionality
4. **User Research**: Determine demand for collaborative features
5. **Security Assessment**: Evaluate security implications

## Example Enhanced MCP Tools

```typescript
// Connect to MWS instance
{
  name: "connect_mws",
  description: "Connect to a MultiWikiServer instance",
  inputSchema: {
    type: "object",
    properties: {
      serverUrl: { type: "string", description: "MWS server URL" },
      username: { type: "string", description: "Username" },
      password: { type: "string", description: "Password" }
    }
  }
}

// Create collaborative wiki
{
  name: "create_mws_wiki",
  description: "Create a collaborative wiki on MWS",
  inputSchema: {
    type: "object",
    properties: {
      name: { type: "string", description: "Wiki name" },
      description: { type: "string", description: "Wiki description" },
      isPublic: { type: "boolean", description: "Public access" },
      collaborators: {
        type: "array",
        items: { type: "string" },
        description: "Initial collaborator usernames"
      }
    }
  }
}
```

## Conclusion

MWS integration would significantly expand the capabilities of our TiddlyWiki MCP server, enabling collaborative knowledge management workflows. However, it requires careful consideration of security implications and API stability.