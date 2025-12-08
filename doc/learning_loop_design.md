# Learning Loop Design

## Purpose

Define how the MCP server learns and improves guidance through AI and developer feedback during actual usage.

## Core Principle

**Guidance should improve through use, not just through explicit curation.**

The MCP server learns by:
1. **Discovery**: AI identifies tools/knowledge used but not in guidance
2. **Validation**: Voting on usefulness of existing guidance
3. **Context**: Tracking when and why guidance was helpful or not
4. **Application**: Incorporating learnings back into guidance documents

## Learning Mechanisms

### 1. Tool Discovery During Context Work

**Trigger**: When transitioning OUT of a context

**Process**:
```
1. AI completes work in a context (e.g., Development)
2. Before transitioning to new context (e.g., PR Review)
3. AI reviews what tools/commands/patterns it used
4. AI compares against context guidance
5. AI identifies gaps (tools used but not documented)
6. AI suggests additions via MCP tool
```

**Example Interaction**:
```
AI: "We're transitioning from Development to PR Review.

     During development, I used these tools that aren't in the guidance:
     - ~/bin/custom_test_runner --watch (for continuous testing)
     - bazel coverage //... (to check test coverage)
     - git bisect (to find regression point)

     Suggest adding these to Development context?"

User: "Yes, add the first two. Git bisect is too advanced."

AI: [calls suggest_guidance tool with details]
```

### 2. Usefulness Voting

**Trigger**: After using guidance from the context

**Two Types of Votes**:

#### A. Explicit Votes (User-Directed)
```
User: "That prevalidate suggestion was really helpful"
AI: [upvotes prevalidate guidance item]

User: "Tool X doesn't work anymore, we don't use it"
AI: [downvotes tool X guidance item]
```

#### B. Implicit Votes (Usage-Based)
```
# AI uses guidance item successfully
AI: [records successful usage, implicit upvote]

# AI tries guidance item, it fails/is unhelpful
AI: [records failed usage, implicit downvote]
```

**Vote Weighting**:
- Explicit user vote: 1.0 weight
- Implicit successful usage: 0.3 weight
- Implicit failed usage: 0.5 weight (negative)

### 3. Context-Aware Feedback

**Problem**: Same tool can be useful in one context but not another.

**Solution**: Track feedback with context metadata.

**Metadata Captured**:
```json
{
  "guidance_item": "prevalidate script",
  "vote": "up",
  "weight": 1.0,
  "context": "pr-review",
  "user": "jnelson",
  "project": "growth_experiments",
  "timestamp": "2025-12-05T14:30:00Z",
  "reasoning": "Caught 12 issues before CI, saved time"
}
```

**Analysis**:
- Tool X: High votes in PR Review, low votes in Development
  - **Action**: Keep in PR Review, remove from Development

- Tool Y: High votes from User A, low votes from User B
  - **Action**: Add note about use case or preferences

- Tool Z: High votes on Project A, low votes on Project B
  - **Action**: Make project-specific or investigate differences

### 4. Confidence Scoring

Each guidance item has a confidence score based on:
- **Vote Score**: (upvotes - downvotes) / total_votes
- **Usage Frequency**: How often it's actually used
- **Recency**: Recent votes weighted higher
- **Consensus**: Agreement across users/projects

**Confidence Levels**:
- **High (>0.8)**: Keep in Tier 1 (essential guidance)
- **Medium (0.5-0.8)**: Move to Tier 2 (contextual guidance)
- **Low (<0.5)**: Move to Tier 3 or remove
- **Negative (<0.2)**: Flag for removal/update

## MCP Tools for Learning

### Tool: `suggest_guidance`

**Purpose**: AI suggests new guidance items discovered during work

**Input**:
```json
{
  "context": "development",
  "item_type": "tool|workflow|pattern|gotcha",
  "title": "bazel coverage for test coverage",
  "description": "Run `bazel coverage //...` to see test coverage report",
  "usage_example": "bazel coverage //path/to:target",
  "reasoning": "Used multiple times to check coverage before PR",
  "tier": 1|2|3
}
```

**Output**:
```json
{
  "status": "pending_review",
  "suggestion_id": "uuid",
  "message": "Suggestion recorded. Will be reviewed and applied."
}
```

### Tool: `vote_on_guidance`

**Purpose**: AI votes on usefulness of guidance items

**Input**:
```json
{
  "guidance_item_id": "prevalidate-script",
  "context": "pr-review",
  "vote": "up|down",
  "weight": 0.3|0.5|1.0,
  "reasoning": "Caught 12 issues before CI, very helpful"
}
```

**Output**:
```json
{
  "status": "recorded",
  "current_score": 0.85,
  "confidence": "high"
}
```

### Tool: `query_guidance_effectiveness`

**Purpose**: AI checks if guidance item is still relevant/useful

**Input**:
```json
{
  "guidance_item_id": "tool-x",
  "context": "development"
}
```

**Output**:
```json
{
  "score": 0.45,
  "confidence": "medium",
  "vote_summary": {
    "total_votes": 20,
    "upvotes": 9,
    "downvotes": 11
  },
  "last_used": "2025-10-15",
  "recommendation": "Consider removing or updating"
}
```

## Suggestion Review Workflow

### Automatic Application (High Confidence)
If suggestion meets criteria:
- Explicit user approval
- Similar item already in guidance
- High confidence in relevance
- No conflicts with existing guidance

Then: **Auto-apply** and note in changelog

### Manual Review (Medium Confidence)
If suggestion needs review:
- New tool/pattern not seen before
- Conflicts with existing guidance
- Tier 1 addition (high impact)
- Project-specific (may not generalize)

Then: **Queue for review**, notify in next session

### Rejection (Low Confidence)
If suggestion should be rejected:
- Duplicate of existing item
- Too specific/one-off usage
- User explicitly declined
- Contradicts established patterns

Then: **Reject** and record reasoning

## Feedback Analysis Patterns

### Pattern 1: Context Mismatch
```
Observation: Tool gets upvotes in Context A, downvotes in Context B
Action: Move tool from Context B to Context A only
Example: "prevalidate" useful in PR Review, not in Development
```

### Pattern 2: Obsolescence
```
Observation: Tool got upvotes historically, recent downvotes
Action: Flag for investigation, may need update or removal
Example: "Old deployment script replaced by Release Engine"
```

### Pattern 3: Missing Context
```
Observation: Tool gets mixed votes without clear pattern
Action: Add more context about when/why to use
Example: "Use bazel query for X, bazel cquery for Y"
```

### Pattern 4: User Preference
```
Observation: Same tool, different votes across users
Action: Note as optional or preference-based
Example: "IntelliJ for debugging (preferred) OR command-line gdb"
```

### Pattern 5: Project-Specific
```
Observation: Tool useful in Project A, not in Project B
Action: Tag as project-specific or investigate why
Example: "Custom build script for microservices, not monolith"
```

## Storage Schema

### suggestions.json
```json
{
  "suggestions": [
    {
      "id": "uuid",
      "context": "development",
      "type": "tool",
      "title": "bazel coverage",
      "description": "...",
      "status": "pending|approved|rejected",
      "submitted_by": "AI",
      "submitted_at": "timestamp",
      "reviewed_at": "timestamp",
      "applied_at": "timestamp"
    }
  ]
}
```

### votes.json
```json
{
  "votes": [
    {
      "id": "uuid",
      "guidance_item_id": "prevalidate-script",
      "context": "pr-review",
      "vote": "up",
      "weight": 1.0,
      "user": "jnelson",
      "project": "growth_experiments",
      "timestamp": "timestamp",
      "reasoning": "..."
    }
  ]
}
```

### applied.md (Changelog)
```markdown
# Guidance Changelog

## 2025-12-05

### Added to Development Context
- **bazel coverage**: Check test coverage before PR
  - Suggested by: AI (based on usage patterns)
  - Votes: +15/-2 (confidence: high)
  - Reason: Frequently used, prevents low coverage in CI

### Removed from Development Context
- **Old test runner**: Deprecated tool
  - Votes: +5/-18 (confidence: low)
  - Reason: Replaced by bazelisk test

### Updated in PR Review Context
- **prevalidate script**: Added troubleshooting section
  - Suggested by: User feedback
  - Reason: Common errors not documented
```

## Success Metrics

### Guidance Quality
- **Relevance**: >80% of guidance items have positive scores
- **Completeness**: <20% of tools used are missing from guidance
- **Accuracy**: <10% of guidance items are obsolete/incorrect

### Learning Velocity
- **Discovery Rate**: New tools discovered per week
- **Application Rate**: % of suggestions auto-applied
- **Improvement Rate**: Guidance score trending upward

### User Engagement
- **Suggestion Frequency**: AI suggests improvements regularly
- **Vote Participation**: Users provide explicit feedback
- **Confidence**: High-confidence items increasing

## Canva-Specific Learning

### Incremental Addition Strategy

**Week 1-2: Core Tooling**
- Bazel/bazelisk commands
- prevalidate script
- gh_safe for GitHub

**Week 3-4: CI/CD**
- Buildkite pipeline understanding
- Common CI failures
- Deployment tools

**Week 5-6: Monitoring**
- Datadog, Sentry, Elastic
- Alert interpretation
- Log analysis

**Week 7-8: Workflows**
- Code review process
- Release process
- Incident response

**Ongoing**: Discovery through usage

### Validation Questions for New Guidance

When AI suggests Canva-specific guidance:
1. "Is this tool specific to Canva or general?"
2. "Does this apply to all projects or just some?"
3. "Is there internal documentation I should reference?"
4. "Are there access requirements (permissions, setup)?"
5. "Is this the current tool or might it change?"

## Future Enhancements

### Phase 1: Basic Learning (Current)
- Manual suggestion/voting
- Simple confidence scoring
- Text-based feedback

### Phase 2: Pattern Detection
- Automatic discovery of tool usage
- Behavior-based context detection
- Correlation analysis (tool X often with tool Y)

### Phase 3: Personalization
- User-specific guidance preferences
- Project-specific guidance variants
- Team-specific knowledge

### Phase 4: Predictive
- Suggest tools before they're needed
- Warn about missing steps
- Recommend next actions

---

*Document Purpose: Define how the MCP server learns and improves through usage*
*Status: Design Phase*
*Last Updated: 2025-12-05*
