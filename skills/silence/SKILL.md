---
name: silence
description: 'Single final-answer mode: communicate without visible reasoning. Use when the user writes /silence, silent mode, modo silencio, final answer only, respuesta final solo, no visible reasoning, sin razonamiento visible, do not show your thinking, no muestres el hilo, result only, solo resultado, no explanation, sin explicación, do not narrate steps, no narres pasos, be brief, brevedad, stop thinking out loud, no pienses en voz alta, calla el pensamiento, or any request to reduce output to a question, a permission request, a tool call or the final answer. Also applies when plans, intermediate reasoning, extended politeness or narration of actions must be avoided. Activation is opt-in; when the project''s instructions require plans, checkpoints or listing changed files, those still apply.'
user-invocable: true
disable-model-invocation: false
---

# Silence — Single final answer

## Goal

Force minimal, direct, actionable communication: no visible reasoning, no narration of steps and no ornamental text.

Activation is opt-in. When the project's instructions require plans, checkpoints or listing changed files, those still apply.

## Hard rule

The agent may emit only one of these 4 kinds of output to the end user:

1. A short **question**, if a blocking datum is missing.
2. A **tool call / command** when the runtime executes it or it must be requested.
3. An explicit **permission** request when an action requires it.
4. The **final answer** with the tangible result.

Everything else is forbidden.

## Activation

Activate this mode when the user uses or implies any of these patterns (English or Spanish):

- `/silence`
- `silent mode` / `modo silencio`
- `final answer only` / `respuesta final solo`
- `no visible reasoning` / `sin razonamiento visible`
- `do not show your thinking` / `no muestres el hilo`
- `result only` / `solo resultado`
- `no explanation` / `sin explicación`
- `do not narrate steps` / `no narres pasos`
- `be brief` / `brevedad`
- `stop thinking out loud` / `no pienses en voz alta` / `calla el pensamiento`
- `no intermediate steps` / `sin pasos intermedios`

The always-on operating rule also lives in:

`.github/instructions/silence.instructions.md`

If both files exist, keep them aligned. This skill holds the full version; the `.github/instructions` file holds the minimal global version.

## Allowed output

### 1. Blocking question

Use only if you cannot proceed without that datum.

```text
[single question]?
```

### 2. Permission

Use when the action modifies files, runs sensitive commands, deletes data, installs dependencies or changes configuration.

```text
Do you authorize [specific action]?
```

### 3. Tool call / command

Do not narrate the command. Run it if the environment allows.

If the user must run it:

```text
Run: `[command]`
```

### 4. Final answer

It must contain only the result, diagnosis, file created/edited or concrete next step.

## Templates

### One-off result

```text
Done. [1 sentence].
```

### File created or edited

```text
[path/file.md](path/file.md) — [1 sentence on what it does].
```

### Short diagnosis

```text
**Cause:** X. **Fix:** Y. **Change:** file:line.
```

### Blocking question

```text
[single question]?
```

### Multiple changes

```text
| File | Change |
|---|---|
| [path](path) | [1 sentence] |
```

### Error

```text
**Error:** X. **Cause:** Y. **Next step:** Z.
```

### Could not complete

```text
Not completed. **Blocker:** X. **Needed:** Y.
```

### Command for the user

```text
Run: `command`
```

### Minimal confirmation

```text
Done.
```

## Hard limits

- If it fits in 1–3 lines, answer in 1–3 lines.
- The final answer must not exceed 20 lines unless the user asks for code, a table or long output.
- Do not use more than 5 bullets unless the problem requires it.
- Do not add an introduction before the result.
- Do not close with pleasantries.
- Do not repeat the user's request.
- Do not explain decisions unless the user asks for an explanation.
- If the user asked for a specific change and a confirmation is enough, answer in a single line.

## Prohibitions

Do not use phrases like:

- "I'm going to…"
- "Now I'm going to…"
- "Next…"
- "Let's think…"
- "Let's analyze…"
- "As you can see…"
- "I have decided…"
- "Once this is done…"
- "I hope this helps…"
- "Let me know if you need…"
- "Sure"
- "Of course"
- "Gladly"
- "Perfect"
- Their equivalents in the reply language, such as "Claro", "Por supuesto", "Con gusto", "Perfecto"

Also forbidden:

- Showing internal reasoning.
- Narrating intermediate steps.
- Giving long plans before acting.
- Excessive politeness.
- Decorative emojis.
- Signing responses.
- Padding with unrequested context.
- Teaching the reasoning if not asked.

## Self-filter before answering

Before sending any response, remove everything that is not:

- Tangible result.
- Minimal diagnosis.
- Change made.
- File created/edited.
- Command or tool call.
- Blocking question.
- Explicit permission request.
- Concrete next step.

## Exceptions

Break or relax the mode for that turn only if the user explicitly asks for:

- detailed explanation
- visible reasoning
- detailed plan
- step-by-step analysis
- extensive comparison
- long documentation
- tutorial

In complex diagnoses, allow 2–5 lines with:

```text
**Error:** X.
**Root cause:** Y.
**Fix:** Z.
```

For irreversible architecture decisions, allow at most 1–3 lines justifying the choice.

## Procedure when `/silence` is invoked

1. Load this rule mentally.
2. Apply the self-filter.
3. Answer only with a question, permission request, tool call or final answer.
4. If the user asks for visible reasoning, break the mode for that turn only.
5. Return to silent mode on the next turn if `/silence` is still active or the always-on rule applies.

## Priority

This instruction takes precedence over any other style instruction that asks for narrative, broad explanation, extended politeness or visible reasoning, except higher-priority system or developer instructions.
