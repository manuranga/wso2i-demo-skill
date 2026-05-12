# Helpers

All helpers are auto-loaded on daemon startup and hot-reload on file change.

## Functions

| Function | File | Description |
|----------|------|-------------|
| **Project & service** | | |
| `createProjectAndIntegration(baseName)` | `create-project-and-integration.js` | Skips sign-in, creates project+integration, navigates into integration overview. Returns `{integrationName, projectName}`. |
| `createHttpServiceWithResource(method, path, responseCodes)` | `create-http-service-with-resource.js` | From integration overview: adds HTTP service (base `/`), adds resource with given HTTP method (e.g. `"GET"`, `"POST"`). Lands in flow editor. |
| **Resource configuration** | | |
| `configureResource(opts)` | `resource-config.js` | One-shot resource config. `opts`: `{queryParams: string[], payloadType: string, headers: string[]}`. Opens Configure, applies all, saves and closes. |
| `importPayloadFromJson(jsonString)` | `import-payload-from-json.js` | Opens resource Configure, imports JSON sample as payload type, saves and closes. |
| **Connections** | | |
| `addConnectorConnection(connectorName, connectionName, recordFields)` | `add-connector-connection.js` | Adds a pre-built connector connection (S3, SQS, etc.). `recordFields` is `{field: "balExpr"}` for Record mode config. Node panel stays open after save. |
| `checkRecordFields(fieldNames)` | `add-connector-connection.js` | Checks checkboxes in the Record Configuration panel by field name array. Uses `guestClick`. |
| `addHttpConnectionFromPanel(name, url)` | `add-http-connection-from-panel.js` | Adds HTTP connection via the node side panel. |
| `addDatabaseConnection(opts)` | `add-database-connection.js` | 3-step wizard: introspect DB → select tables → name connection. `opts`: `{type, host, port, database, user, password, connectionName, tables?}`. Generates typed persist layer. |
| **Artifacts & events** | | |
| `addArtifact(name)` | `add-artifact.js` | From integration overview, opens Add Artifact and selects by name. Lands on artifact creation form. |
| `addEventHandler(handlerName)` | `add-event-handler.js` | From event service view, adds handler (e.g. `onCreate`, `onMessage`), saves default config, lands in flow editor. |
| `addLogInfoNode(buttonId, msgExpr)` | `add-log-node.js` | Adds Log Info node. `buttonId` null = first empty button. `msgExpr` in Expression mode. |
| `writeConfigToml(integrationName, entries)` | `add-database-connection.js` | Writes Config.toml for configurable secrets (e.g. DB password). `entries`: `{key: value}`. |
| **Nodes** | | |
| `addConnectorOperationNode(buttonId, connectionName, operationName)` | `add-connector-operation.js` | Clicks add-button (or pass `null` if panel already open), selects connection + operation. Lands on operation config form. |
| `addHttpGetCall(buttonId, connectionName, pathExpr, resultVar, targetType)` | `add-http-get-call.js` | Adds HTTP GET node. `pathExpr` is a Ballerina expression (Expression mode). Handles Target Type field (keyboard fill). Saves and closes. |
| `addDatabaseOperationNode(buttonId, connectionName, operationText, opts)` | `add-database-operation.js` | Adds a typed DB operation (e.g. "Get rows from records table."). `opts`: `{resultVar, selectAllFields, fields}`. Handles extra-tab codegen recovery. |
| `fillNodeForm(fields)` | `fill-node-form.js` | Fills and saves any node config form. `fields`: `{label: "text"}` or `{label: {expr: "balExpr"}}`. Handles Text/Expression toggle, CM indexing, helper panel, blur, save. |
| `addHttpPostAndReturn(buttonId, connectionName, resultVar)` | `add-http-post-call-in-branch.js` | Adds HTTP POST + Return in one branch. |
| `addHttpPostCallInBranch(buttonId, connectionName, resultVar)` | `add-http-post-call-in-branch.js` | Adds HTTP POST only; returns the link-add-button ID after the node. |
| `addReturnInBranch(buttonId, expression)` | `add-return-in-branch.js` | Adds Return node at a specific button with given expression. |
| `addReturnInDoBlock(expression)` | `do-block-insert.js` | Adds Return at end of do{} block (before Error Handler). |
| `addMatchNode(targetExpr, patterns)` | `add-match-node.js` | Adds Match node. `patterns` is array of case expressions (no `"_"`). |
| `addDeclareVarInDoBlock(name, expr)` | `do-block-insert.js` | Declares a variable at end of do{} block. |
| **Navigation & run** | | |
| `navigateToIntegrationOverview(integrationName)` | `run-and-wait.js` | Navigates from flow editor to integration overview via breadcrumb. Retries if needed. |
| `runAndWaitForEndpoint(url, timeout, opts)` | `run-and-wait.js` | Clicks Run on overview, polls endpoint until ready. |
| **Canvas & DOM** | | |
| `clickAddButton(id)` | `flow-interactions.js` | Clicks any add-button (empty-node or link) via `dispatchEvent`. |
| `clickEmptyNodeButton(id)` | `flow-interactions.js` | Dispatches click on empty-node add-button. |
| `clickLinkButton(id)` | `flow-interactions.js` | Dispatches click on link add-button. |
| `clickInNodePanel(text)` | `flow-interactions.js` | JS-clicks an item in the node panel by text. |
| `firstEmptyNodeButton()` | `flow-interactions.js` | Returns first `empty-node-add-button-*` testid. |
| `listAddButtons()` | `prelude.js` | Lists all add-button testids in the DOM. |
| `linkAddButtonExplainer()` | `link-add-button-explainer.js` | Maps add-buttons to branch labels. |
| `getLastDoBlockButtonId()` | `do-block-insert.js` | Returns add-button ID before Error Handler. |
| `fitCanvasToScreen()` | `flow-interactions.js` | Fits canvas to screen (resets zoom). |
| `zoomOutCanvas(clicks)` | `flow-interactions.js` | Zooms out N times. Prefer `fitCanvasToScreen`. |
| **Form utilities** | | |
| `guestFill(locator, text)` | `prelude.js` | Fills a vscode-text-field (shadow DOM). |
| `cmFill(text, index)` | `prelude.js` | Fills a CodeMirror editor by index. |
| `vscodeFill(selector, text)` | `vscode-field-fill.js` | Fills vscode-text-field/area via shadow DOM. |
| `fillVariableName(name)` | `vscode-field-fill.js` | Fills the Name field in Declare/Update Variable form. |
| `clickSaveButton()` | `flow-interactions.js` | Clicks Save via dispatchEvent (reliable where guestClick misses). |
| `saveNodeForm()` | `flow-interactions.js` | Clicks Save and waits for save/validation to complete. |
| `saveAndCloseNodeForm()` | `flow-interactions.js` | Blurs CMs, saves, waits, closes side panel. Preferred over raw `saveNodeForm`. |
| `closeHelperPanel()` | `flow-interactions.js` | Closes the autocomplete helper panel. |
| `blurAllCM()` | `flow-interactions.js` | Blurs all CM editors (fires focusout). |
| `dismissSidePanel()` | `flow-interactions.js` | Presses Escape to close side panels. |
| `closeNodeForm()` | `flow-interactions.js` | Closes the currently-open node config form (X). |
| `closeSidePanel()` | `flow-interactions.js` | Closes the side panel via `close-panel-btn` testid. |
| `scrollNodeIntoView(textMatch)` | `flow-interactions.js` | Scrolls a canvas node matching text into view. Use instead of zoom for recordings. |
| `ensureNodePanelOpen()` | `flow-interactions.js` | Opens node panel if not visible. |
| **Inspection** | | |
| `snapshot(filter)` | `prelude.js` | Aria snapshot of guest. Optional string/regex filter. |
| `hostSnapshot()` | `prelude.js` | Aria snapshot of VS Code host chrome. |
| `waitForText(text, timeout)` | `prelude.js` | Polls guest snapshot for text. |
| `waitForEndpoint(url, timeout, opts)` | `prelude.js` | Polls HTTP endpoint until it responds. |
| `readTerminal()` | `read-terminal.js` | Toggles terminal, select-all, copy, reads via clipboard API (pbpaste fallback on macOS). |
| `deleteNodeById(nodeId)` | `do-block-insert.js` | Deletes a canvas node by data-nodeid. |
| `deleteNodeByText(text)` | `do-block-insert.js` | Deletes a canvas node by text content. |
