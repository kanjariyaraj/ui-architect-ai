import * as vscode from 'vscode';
import * as path from 'path';
import { RecommendationEngine } from '@ui-architect/recommendation-engine';

export function activate(context: vscode.ExtensionContext) {
    console.log('UI Architect AI is now active!');

    // Initialize Recommendation Engine (using the local knowledge base)
    // In a real production extension, this would fetch from a CDN or local cache
    const dbPath = path.resolve(context.extensionPath, '../../data/knowledge-base.json');
    const engine = new RecommendationEngine(dbPath);

    // Register Recommendation Command
    let recommendCommand = vscode.commands.registerCommand('ui-architect.recommend', async () => {
        const prompt = await vscode.window.showInputBox({
            prompt: 'Describe your design needs (e.g., "Premium SaaS landing page")',
            placeHolder: 'Enter design prompt...'
        });

        if (prompt) {
            vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: "UI Architect: Analyzing design patterns...",
                cancellable: false
            }, async (progress) => {
                const results = engine.generateRecommendations(prompt);
                
                // Show top component as a starting point
                if (results.components.length > 0) {
                    const top = results.components[0];
                    const action = await vscode.window.showInformationMessage(
                        `Top Suggestion: ${top.name}`,
                        'View Details', 'Copy URL'
                    );

                    if (action === 'View Details') {
                        vscode.env.openExternal(vscode.Uri.parse(top.url));
                    } else if (action === 'Copy URL') {
                        vscode.env.clipboard.writeText(top.url);
                    }
                }
            });
        }
    });

    // Register Sidebar Provider
    const sidebarProvider = new DesignIntelligenceProvider(context.extensionUri, engine);
    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(
            "ui-architect-sidebar",
            sidebarProvider
        )
    );

    context.subscriptions.push(recommendCommand);
}

class DesignIntelligenceProvider implements vscode.WebviewViewProvider {
    constructor(
        private readonly _extensionUri: vscode.Uri,
        private readonly _engine: RecommendationEngine
    ) {}

    public resolveWebviewView(
        webviewView: vscode.WebviewView,
        context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken
    ) {
        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this._extensionUri]
        };

        webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

        webviewView.webview.onDidReceiveMessage(data => {
            switch (data.type) {
                case 'getRecommendations': {
                    const results = this._engine.generateRecommendations(data.value);
                    webviewView.webview.postMessage({ type: 'results', value: results });
                    break;
                }
                case 'openUrl': {
                    vscode.env.openExternal(vscode.Uri.parse(data.value));
                    break;
                }
                case 'copy': {
                    vscode.env.clipboard.writeText(data.value);
                    vscode.window.showInformationMessage('Copied to clipboard!');
                    break;
                }
            }
        });
    }

    private _getHtmlForWebview(webview: vscode.Webview) {
        const nonce = getNonce();
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource}; script-src 'nonce-${nonce}';">
    <style>
        body { font-family: var(--vscode-font-family); color: var(--vscode-foreground); padding: 10px; }
        .input-group { display: flex; gap: 5px; margin-bottom: 20px; }
        input { flex: 1; background: var(--vscode-input-background); color: var(--vscode-input-foreground); border: 1px solid var(--vscode-input-border); padding: 5px; }
        button { background: var(--vscode-button-background); color: var(--vscode-button-foreground); border: none; padding: 5px 10px; cursor: pointer; }
        button:hover { background: var(--vscode-button-hoverBackground); }
        .category { margin-top: 15px; }
        .category-title { font-weight: bold; border-bottom: 1px solid var(--vscode-panel-border); margin-bottom: 5px; font-size: 0.9em; text-transform: uppercase; }
        .item { padding: 5px; border-radius: 3px; margin-bottom: 5px; background: var(--vscode-sideBar-background); border: 1px solid var(--vscode-panel-border); }
        .item:hover { background: var(--vscode-list-hoverBackground); }
        .item-name { font-weight: bold; font-size: 0.9em; display: block; }
        .item-desc { font-size: 0.8em; color: var(--vscode-descriptionForeground); margin: 3px 0; }
        .item-actions { display: flex; gap: 5px; margin-top: 5px; }
        .btn-small { font-size: 0.7em; padding: 2px 5px; }
    </style>
</head>
<body>
    <h3>UI Architect</h3>
    <div class="input-group">
        <input type="text" id="promptInput" placeholder="Design prompt...">
        <button id="searchBtn">Generate</button>
    </div>
    <div id="resultsContainer"></div>

    <script nonce="${nonce}">
        const vscode = acquireVsCodeApi();
        const searchBtn = document.getElementById('searchBtn');
        const promptInput = document.getElementById('promptInput');
        const resultsContainer = document.getElementById('resultsContainer');

        searchBtn.addEventListener('click', () => {
            const prompt = promptInput.value;
            if (prompt) {
                resultsContainer.innerHTML = 'Analyzing...';
                vscode.postMessage({ type: 'getRecommendations', value: prompt });
            }
        });

        window.addEventListener('message', event => {
            const message = event.data;
            if (message.type === 'results') {
                renderResults(message.value);
            }
        });

        function renderResults(results) {
            resultsContainer.innerHTML = '';
            const categories = [
                { key: 'components', label: 'Components' },
                { key: 'animations', label: 'Animations' },
                { key: 'icons', label: 'Icons' }
            ];

            categories.forEach(cat => {
                const items = results[cat.key];
                if (items && items.length > 0) {
                    const section = document.createElement('div');
                    section.className = 'category';
                    section.innerHTML = \`<div class="category-title">\${cat.label}</div>\`;
                    
                    items.slice(0, 3).forEach(item => {
                        const itemEl = document.createElement('div');
                        itemEl.className = 'item';
                        
                        const nameSpan = document.createElement('span');
                        nameSpan.className = 'item-name';
                        nameSpan.textContent = item.name;
                        
                        const descP = document.createElement('p');
                        descP.className = 'item-desc';
                        descP.textContent = item.description.substring(0, 60) + '...';
                        
                        const actionsDiv = document.createElement('div');
                        actionsDiv.className = 'item-actions';
                        
                        const viewBtn = document.createElement('button');
                        viewBtn.className = 'btn-small';
                        viewBtn.textContent = 'View';
                        viewBtn.onclick = () => vscode.postMessage({ type: 'openUrl', value: item.url });
                        
                        const copyBtn = document.createElement('button');
                        copyBtn.className = 'btn-small';
                        copyBtn.textContent = 'Copy';
                        copyBtn.onclick = () => vscode.postMessage({ type: 'copy', value: item.url });
                        
                        actionsDiv.appendChild(viewBtn);
                        actionsDiv.appendChild(copyBtn);
                        
                        itemEl.appendChild(nameSpan);
                        itemEl.appendChild(descP);
                        itemEl.appendChild(actionsDiv);
                        
                        section.appendChild(itemEl);
                    });
                    resultsContainer.appendChild(section);
                }
            });
        }
    </script>
</body>
</html>`;
    }
}

function getNonce() {
    let text = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < 32; i++) {
        text += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return text;
}


export function deactivate() {}
