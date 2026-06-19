
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { pipeline } from 'stream';
import { promisify } from 'util';

const streamPipeline = promisify(pipeline);
const REGISTRY_URL = 'https://chains.cosmos.directory';
const LOGO_DIR = path.join(process.cwd(), 'public', 'logos');

// Manual overrides for missing logos (will be populated as we find them)
const MANUAL_LOGOS: Record<string, string> = {
    'blockx': 'https://raw.githubusercontent.com/cosmos/chain-registry/master/blockx/images/blockx.png',
    'bluechip': 'https://raw.githubusercontent.com/cosmos/chain-registry/master/bluechip/images/bluechip.png',
    'heli': 'https://raw.githubusercontent.com/cosmos/chain-registry/master/heli/images/heli.png',
    'joltify': 'https://raw.githubusercontent.com/cosmos/chain-registry/master/joltify/images/joltify.png',
    'kudora': 'https://raw.githubusercontent.com/cosmos/chain-registry/master/kudora/images/kudora.png',
    // 'lombardledger': '...', // 403 Forbidden
    'neura': 'https://raw.githubusercontent.com/cosmos/chain-registry/master/neura/images/neura.png',
    'nillion': 'https://raw.githubusercontent.com/cosmos/chain-registry/master/nillion/images/nillion.png',
    'optio': 'https://raw.githubusercontent.com/cosmos/chain-registry/master/optio/images/optio.png',
    'paxi': 'https://raw.githubusercontent.com/cosmos/chain-registry/master/paxi/images/paxi.png',
    'unicorn': 'https://raw.githubusercontent.com/cosmos/chain-registry/master/unicorn/images/unicorn.png',
    'xrplevm': 'https://raw.githubusercontent.com/cosmos/chain-registry/master/xrplevm/images/xrplevm.png'
};

interface Chain {
    chain_name: string;
    image?: string;
    images?: {
        png?: string;
        svg?: string;
        theme?: {
            primary_color_hex?: string;
        }
    }[];
}

async function downloadImage(url: string, filepath: string) {
    const response = await axios.get(url, { responseType: 'stream' });
    await streamPipeline(response.data, fs.createWriteStream(filepath));
}

async function downloadLogos() {
    if (!fs.existsSync(LOGO_DIR)) {
        fs.mkdirSync(LOGO_DIR, { recursive: true });
    }

    console.log('Fetching chain list...');
    try {
        const response = await axios.get(REGISTRY_URL);
        const chains: Chain[] = response.data.chains;
        console.log(`Found ${chains.length} chains. Downloading logos...`);

        const missingLogos: string[] = [];
        let downloadedCount = 0;

        for (const chain of chains) {
            let imageUrl = chain.image;

            // Try to get best image from images array if available
            if (chain.images && chain.images.length > 0) {
                // Prefer SVG, then PNG
                const img = chain.images[0];
                imageUrl = img.svg || img.png || imageUrl;
            }

            // Check manual overrides
            if (MANUAL_LOGOS[chain.chain_name]) {
                imageUrl = MANUAL_LOGOS[chain.chain_name];
            }

            if (!imageUrl) {
                missingLogos.push(chain.chain_name);
                process.stdout.write('x');
                continue;
            }

            // Fix raw github urls if they are pointing to the old master branch which might redirect or fail? 
            // Actually the registry returns raw.githubusercontent.com urls usually.
            // But let's ensure we don't use the broken ping.pub proxy if it somehow crept in.
            if (imageUrl.includes('registry.ping.pub')) {
                imageUrl = imageUrl.replace('registry.ping.pub', 'raw.githubusercontent.com/cosmos/chain-registry/master');
            }

            const ext = path.extname(imageUrl).split('?')[0] || '.png'; // Default to png if no ext
            const filename = `${chain.chain_name}${ext}`;
            const filepath = path.join(LOGO_DIR, filename);

            if (fs.existsSync(filepath)) {
                // Skip if already exists? Or overwrite? Let's overwrite to be sure we have latest.
                // Actually, to save time, let's skip if exists and size > 0
                // fs.unlinkSync(filepath); 
            }

            try {
                await downloadImage(imageUrl, filepath);
                downloadedCount++;
                process.stdout.write('.');
            } catch (error) {
                // console.error(`Failed to download ${chain.chain_name}: ${imageUrl}`);
                missingLogos.push(chain.chain_name);
                process.stdout.write('E');
            }
        }

        console.log('\n\nDownload Complete.');
        console.log(`Downloaded: ${downloadedCount}`);
        console.log(`Missing/Failed: ${missingLogos.length}`);
        console.log('Missing Chains:', missingLogos.join(', '));

        fs.writeFileSync('missing_logos.txt', missingLogos.join('\n'));

        // Generate manifest
        const manifest: Record<string, string> = {};
        const files = fs.readdirSync(LOGO_DIR);
        files.forEach(file => {
            if (file.endsWith('.json')) return; // Skip manifest itself if it exists
            const chainName = file.split('.')[0];
            manifest[chainName] = `/logos/${file}`;
        });
        fs.writeFileSync(path.join(LOGO_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2));
        console.log('Manifest generated at public/logos/manifest.json');

    } catch (error) {
        console.error('Error fetching registry:', error);
    }
}

downloadLogos();
