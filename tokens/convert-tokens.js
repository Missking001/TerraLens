const fs = require('fs');
const path = require('path');

const colorFile = path.join(__dirname, 'color-tokens.json');
const typoFile = path.join(__dirname, 'design-tokens.tokens.json');
const outFile = path.join(__dirname, 'tokens.css');

const colors = JSON.parse(fs.readFileSync(colorFile, 'utf8'));
const typography = JSON.parse(fs.readFileSync(typoFile, 'utf8')).typography;

function resolveColor(ref, root) {
    if (typeof ref === 'string' && ref.startsWith('{') && ref.endsWith('}')) {
        const keys = ref.slice(1, -1).split('.');
        let current = root;
        for (const key of keys) {
            if (current === undefined || current === null) return ref;
            current = current[key];
        }
        if (typeof current === 'string' && current.startsWith('{')) {
            return resolveColor(current, root);
        }
        return current || ref;
    }
    return ref;
}

function toKebabCase(str) {
    return str.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/\s+/g, '-').toLowerCase();
}

let css = ':root {\n';

// 1. Add Light Theme Color Roles (UI only uses roles, omitting primitive palette)
css += '  /* Light Theme Color Roles */\n';
const lightRoles = colors.color.role.light;
for (const [role, ref] of Object.entries(lightRoles)) {
    const value = resolveColor(ref, colors);
    css += `  --color-${toKebabCase(role)}: ${value};\n`;
}

// 2. Add Typography Tokens
css += '\n  /* Typography Tokens */\n';
function flattenTypo(obj, prefix = '') {
    for (const [key, val] of Object.entries(obj)) {
        const kebabKey = toKebabCase(key);
        // Leaf node detection
        if (val && typeof val === 'object' && val.type !== undefined && val.value !== undefined) {
            let finalValue = val.value;
            // Append px for non-zero dimensions
            if (val.type === 'dimension' && finalValue !== 0) {
                finalValue += 'px';
            }
            if (val.type === 'string' && key === 'fontFamily' && finalValue.includes(' ')) {
                finalValue = `"${finalValue}"`;
            }
            css += `  --typography-${prefix}${kebabKey}: ${finalValue};\n`;
        } else if (val && typeof val === 'object') {
            // Recurse for nested objects
            flattenTypo(val, `${prefix}${kebabKey}-`);
        }
    }
}
flattenTypo(typography);

css += '}\n\n';

// 3. Add Dark Theme Color Roles (Using data-theme attribute and media query fallback)
css += '/* Dark Theme Color Roles */\n';
css += '@media (prefers-color-scheme: dark) {\n';
css += '  :root {\n';
const darkRoles = colors.color.role.dark;
for (const [role, ref] of Object.entries(darkRoles)) {
    const value = resolveColor(ref, colors);
    css += `    --color-${toKebabCase(role)}: ${value};\n`;
}
css += '  }\n';
css += '}\n\n';

// Adding a class/data-theme fallback for manual dark mode toggling
css += '[data-theme="dark"] {\n';
for (const [role, ref] of Object.entries(darkRoles)) {
    const value = resolveColor(ref, colors);
    css += `  --color-${toKebabCase(role)}: ${value};\n`;
}
css += '}\n';

fs.writeFileSync(outFile, css, 'utf8');
console.log('Successfully generated tokens.css with color roles and typography variables!');
