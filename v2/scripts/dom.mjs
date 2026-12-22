export const element = (tag, className = '', text = '') => { const node = document.createElement(tag); node.className = className; if (text) node.textContent = text; return node; };
export const button = (text, action, className = 'game-button') => { const node = element('button', className, text); node.type = 'button'; node.onclick = action; return node; };
