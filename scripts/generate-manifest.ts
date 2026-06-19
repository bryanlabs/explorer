
import fs from 'fs';
import path from 'path';

const LOGO_DIR = path.join(process.cwd(), 'public', 'logos');

function generateManifest() {
    if (!fs.existsSync(LOGO_DIR)) {
        console.error('Logo directory does not exist');
        return;
    }

    const manifest: Record<string, string> = {};
    const files = fs.readdirSync(LOGO_DIR);
    files.forEach(file => {
        if (file.endsWith('.json')) return;
        const chainName = file.split('.')[0];
        manifest[chainName] = `/logos/${file}`;
    });

    const manifestPath = path.join(LOGO_DIR, 'manifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    console.log(`Manifest generated at ${manifestPath} with ${Object.keys(manifest).length} entries.`);
}

generateManifest();
