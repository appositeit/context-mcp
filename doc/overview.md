# Context MCP Server - Overview

## Problem Statement

AI assistants lack awareness of where a developer is in their workflow, leading to:
- Overwhelming context with information irrelevant to current task
- Missing critical tools and knowledge specific to the current phase
- No mechanism to learn and improve guidance over time
- Inability to leverage Canva-specific processes and tooling appropriately

## Solution: Context-Aware Guidance via MCP

An MCP server that provides **just-in-time** context-specific guidance to AI assistants as developers move through their workflow.

### Core Concept

**"Tell me when you transition, and I'll tell you what you need to know"**

Rather than pre-loading all possible information, the AI:
1. Detects context transitions based on behavioral signals
2. Queries the MCP server for context-specific guidance
3. Receives relevant tools, workflows, and knowledge for that context
4. Contributes learned knowledge back to improve future guidance

## Architecture Components

### 1. Context Definitions (Resource)
Lightweight resource listing all contexts with:
- Brief description
- Key behavioral signals that indicate this context
- Potential overlaps with other contexts
- Typical transition contexts

**Always available in AI's context** - minimal tokens, maximum awareness.

### 2. Context Guidance (Tool: `get_context_guidance`)
On-demand detailed guidance for a specific context:
- Relevant tools and commands
- Common workflows and patterns
- Canva-specific knowledge
- Things to watch out for
- Success criteria

**Retrieved only when needed** - full detail, zero waste.

### 3. Context Transition (Tool: `declare_context_transition`)
AI declares context changes:
- From context → To context
- Reasoning for transition
- Returns immediate guidance for new context

**Logs transitions** for pattern learning and improvement.

### 4. Learning Loop (Tools: `suggest_guidance`, `vote_on_guidance`)
AI contributes improvements:
- **suggest_guidance**: Recommend new tools/knowledge discovered during work
- **vote_on_guidance**: Upvote useful content, downvote outdated/irrelevant

**Continuous improvement** through usage feedback.

## Six Development Contexts

We define **contexts** (not stages) because:
- They can overlap (debugging during development)
- They're not strictly sequential
- Developers can switch between contexts frequently
- Same activity might span multiple contexts

### Proposed Contexts:

1. **Design**: Planning, research, architecture, documentation
2. **Development**: Inner loop - coding, testing, local iteration
3. **PR Review**: Code review, CI/CD validation, addressing feedback
4. **Deployment**: Release preparation, staging, production rollout
5. **Operations**: Monitoring, maintenance, incident response
6. **Debugging**: Investigation, log analysis, issue resolution

## Information Structure per Context

Each context needs:

### Core Information
- **Description**: What defines this context
- **Entry Signals**: Behaviors that indicate entering this context
- **Exit Signals**: Behaviors that indicate leaving this context
- **Overlaps**: Other contexts that commonly occur simultaneously

### Practical Guidance
- **Essential Tools**: Commands, scripts, utilities
- **Common Workflows**: Step-by-step processes
- **Key Patterns**: Recurring activities and their best practices
- **Validation Steps**: How to verify work in this context

### Canva-Specific Knowledge
- **Tooling**: Canva-specific tools for this context
- **Processes**: Internal workflows and conventions
- **Gotchas**: Common mistakes and how to avoid them
- **Resources**: Internal documentation and help

### Success Indicators
- **Done When**: Criteria for completing work in this context
- **Quality Checks**: Validation before moving to next context
- **Common Transitions**: Where to go next

## Learning Loop Design

### Discovery During Work
When transitioning OUT of a context:
```
AI: "We're moving from Development to PR Review.
     During development, I used these tools:
     - ~/bin/custom_test_runner (not in guidance)
     - bazel coverage command (not in guidance)

     Should I suggest adding these to Development context guidance?"
```

### Voting on Usefulness
After using guidance:
```
AI: "I used the prevalidate script as suggested. It caught 12 issues
     before CI. This was very helpful. [upvotes prevalidate guidance]"

AI: "The guidance mentioned tool X, but we never used it and it doesn't
     seem relevant. [downvotes tool X guidance]"
```

### Feedback Context
Track votes with metadata:
- User/project context
- Timestamp
- Current context when used
- Success/failure of the guidance

This enables:
- Context-specific usefulness (tool useful in deployment, not in development)
- User-specific preferences
- Project-specific variations

## Storage Format

### Directory Structure
```
/Users/jnelson/development/context_mcp/
├── doc/
│   ├── overview.md (this file)
│   └── context_definitions.md (high-level context descriptions)
├── contexts/
│   ├── design.md
│   ├── development.md
│   ├── pr-review.md
│   ├── deployment.md
│   ├── operations.md
│   └── debugging.md
├── learning/
│   ├── suggestions.json (pending suggestions)
│   ├── votes.json (voting history)
│   └── applied.md (changelog of improvements)
└── canva/
    └── (incremental Canva-specific knowledge)
```

### Markdown Format
Human and machine readable:
- Clear headings for parsing
- Code blocks for commands
- Lists for workflows
- Metadata in frontmatter (YAML)

Example:
```markdown
---
context: development
last_updated: 2025-01-15
confidence: high
votes: {up: 45, down: 3}
---

## Essential Tools

### bazel build
Description: Compile code incrementally
Usage: `bazel build //path/to:target`
When: After code changes, before testing
```

## Integration with Active Proxy

This MCP server complements the Active Proxy features:

- **Time Awareness**: Time in context can trigger re-evaluation
- **RAG Enrichment**: Context filters what documentation to inject
- **Context Enrichment**: This IS the context enrichment feature

The Active Proxy can:
1. Inject context awareness into system prompts
2. Filter RAG results by current context
3. Track time spent in each context
4. Suggest context transitions based on time + behavior

## Implementation Phases

### Phase 1: Core Structure
- Define 6 contexts with signals
- Create markdown guidance documents
- Implement basic `get_context_guidance` tool
- Test with manual context declarations

### Phase 2: Learning Loop
- Implement `suggest_guidance` tool
- Implement `vote_on_guidance` tool
- Create suggestion review workflow
- Build feedback analysis

### Phase 3: Canva Integration
- Incrementally add Canva-specific knowledge
- Test with real Canva workflows
- Gather feedback from usage
- Refine based on patterns

### Phase 4: Active Proxy Integration
- Context-aware RAG filtering
- Time-based context re-evaluation
- Automatic context transition detection
- Integrated guidance injection

## Success Metrics

- **Precision**: AI correctly identifies context transitions (>90%)
- **Usefulness**: Provided guidance is relevant and actionable (>80% upvotes)
- **Discovery**: New tools/knowledge added per week (incremental growth)
- **Efficiency**: Reduced tokens in context (only relevant guidance loaded)
- **Learning**: Guidance improves over time (upvote trend)

## Related Documentation

- **Active Proxy Feature Design**: `/Users/jnelson/development/proxy/docs/active_proxy_features.md`
  - Section 3: Lifecycle Enrichment (Context Management)
  - Canva Development Lifecycle Context Research
  - EDP Stages and Code Development Lifecycle

- **Canva Workflow Documentation**: `/Users/jnelson/development/canva/doc/`
  - Canva-specific tooling and processes
  - Internal documentation and patterns

## Next Steps

1. **Crystallize Contexts**: Define the 6 contexts with clear boundaries and signals
2. **Identify Information Needs**: For each context, determine what AI needs to know
3. **Create Initial Guidance**: Write markdown documents for each context
4. **Design MCP Interface**: Define tool signatures and response formats
5. **Build Learning Loop**: Design suggestion and voting mechanisms
6. **Test with Real Workflows**: Use in actual development to validate and refine

---

*Document Purpose: High-level overview of the Lifecycle Context MCP Server concept and architecture*
*Target Audience: Developers implementing the MCP server, AI systems using it*
*Status: Planning Phase*
*Last Updated: 2025-12-05*
