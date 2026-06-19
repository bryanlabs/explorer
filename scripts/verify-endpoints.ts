
import axios from 'axios';
import fs from 'fs';
import path from 'path';

const REGISTRY_URL = 'https://chains.cosmos.directory';

interface Endpoint {
    address: string;
    provider?: string;
}

interface Chain {
    chain_name: string;
    best_apis: {
        rest: Endpoint[];
    };
}

async function verifyEndpoints() {
    console.log('Fetching chain list...');
    try {
        const response = await axios.get(REGISTRY_URL);
        const chains: Chain[] = response.data.chains;
        console.log(`Found ${chains.length} chains. Verifying endpoints...`);

        const results: { chain: string; status: 'OK' | 'FAILED'; endpoint?: string; error?: string }[] = [];
        const workingChains: string[] = [];
        const failedChains: string[] = [];

        for (const chain of chains) {
            const endpoints = chain.best_apis?.rest || [];
            let workingEndpoint = '';

            if (endpoints.length === 0) {
                results.push({ chain: chain.chain_name, status: 'FAILED', error: 'No REST endpoints defined' });
                failedChains.push(chain.chain_name);
                continue;
            }

            let isWorking = false;
            for (const api of endpoints) {
                try {
                    // Set a short timeout to speed up the process
                    await axios.get(`${api.address}/cosmos/base/tendermint/v1beta1/node_info`, { timeout: 3000 });
                    workingEndpoint = api.address;
                    isWorking = true;
                    break; // Found a working one, move to next chain
                } catch (e) {
                    // Try next endpoint
                }
            }

            if (isWorking) {
                results.push({ chain: chain.chain_name, status: 'OK', endpoint: workingEndpoint });
                workingChains.push(chain.chain_name);
                process.stdout.write('.');
            } else {
                results.push({ chain: chain.chain_name, status: 'FAILED', error: 'All endpoints failed' });
                failedChains.push(chain.chain_name);
                process.stdout.write('x');
            }
        }

        console.log('\n\nVerification Complete.');
        console.log(`Working: ${workingChains.length}`);
        console.log(`Failed: ${failedChains.length}`);

        const statusMap: Record<string, string> = {};
        results.forEach(r => {
            statusMap[r.chain] = r.status;
        });

        fs.writeFileSync('endpoint_status.json', JSON.stringify(results, null, 2));
        fs.writeFileSync('failed_chains.txt', failedChains.join('\n'));
        console.log('Results saved to endpoint_status.json and failed_chains.txt');

        // Write to public for app consumption
        const publicPath = path.join(process.cwd(), 'public', 'chain-status.json');
        fs.writeFileSync(publicPath, JSON.stringify(statusMap, null, 2));
        console.log(`Status saved to ${publicPath}`);

    } catch (error) {
        console.error('Error fetching registry:', error);
    }
}

verifyEndpoints();
