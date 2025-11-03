# TiddlyWiki MCP Server Usage Examples

This document provides practical examples of how to use the TiddlyWiki MCP server with Claude.

## Basic Wiki Operations

### Creating a New Wiki

```
Create a new TiddlyWiki for my personal knowledge base at ./my-knowledge-base
```

Claude will use the `create_wiki` tool to initialize a new TiddlyWiki instance.

### Adding Content

```
Add a tiddler titled "Learning Goals" with the following content:
- Master JavaScript fundamentals
- Learn React and modern web development
- Build a portfolio project

Tag it with "goals" and "learning"
```

### Reading Content

```
Show me the content of the "Learning Goals" tiddler from my knowledge base
```

### Organizing with Tags

```
Create several tiddlers about programming concepts:
1. "Variables" - explaining variable declarations and scope
2. "Functions" - covering function syntax and closures
3. "Arrays" - array methods and manipulation

Tag all of them with "javascript" and "concepts"
```

## Advanced Operations

### Using Filters

```
List all tiddlers in my wiki that are tagged with "important"
```

```
Show me all tiddlers that contain the word "project"
```

### Exporting Your Wiki

```
Export my entire knowledge base to an HTML file so I can share it
```

```
Export all my programming notes to JSON format for backup
```

### Installing Plugins

```
Install the markdown plugin in my wiki so I can write tiddlers in Markdown format
```

## Project-Specific Workflows

### Creating a Project Wiki

```
I'm starting a new software project. Create a wiki at ./project-wiki and set up the following tiddlers:
- "Project Overview" with goals and requirements
- "Architecture" for system design notes
- "Meeting Notes" for tracking decisions
- "TODO" for task management

Tag them appropriately for organization.
```

### Research Notes

```
I'm researching machine learning. Help me organize my notes by creating tiddlers for:
- Key algorithms (Neural Networks, Decision Trees, etc.)
- Important papers and their summaries
- Code examples and implementations
- Questions and areas for further study

Make sure to cross-reference related concepts with appropriate tags and links.
```

### Documentation Wiki

```
Convert my project documentation into a TiddlyWiki:
1. Create tiddlers for each major component
2. Add API documentation tiddlers
3. Include setup and deployment guides
4. Create an index tiddler linking to all sections

Export it to HTML when done so the team can access it.
```

## Integration with MultiWikiServer (Future)

The TiddlyWiki MCP server currently works with local wiki files. We're investigating integration with [MultiWikiServer (MWS)](https://mws.tiddlywiki.com/) which would enable:

- Multi-user collaborative wikis
- Advanced access control
- Database-backed storage
- Web-based interface
- Plugin ecosystem

This would expand the MCP server to support enterprise and team use cases.

## Tips for Effective Use

1. **Use descriptive titles**: Make tiddler titles clear and searchable
2. **Tag consistently**: Develop a tagging strategy for easy organization
3. **Cross-reference**: Link related tiddlers using TiddlyWiki's linking syntax
4. **Regular exports**: Export your wikis periodically for backup
5. **Leverage filters**: Use TiddlyWiki's powerful filter language for complex queries

## Error Handling

If you encounter issues:
- Ensure TiddlyWiki CLI is installed globally: `npm install -g tiddlywiki`
- Check that wiki paths are accessible and writable
- Verify tiddler titles don't contain invalid characters
- Make sure the wiki exists before trying to add tiddlers to it