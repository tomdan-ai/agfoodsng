import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'AGFoods',
  projectId: 'YOUR_PROJECT_ID', // Replace with actual project ID or env var
  chains: [sepolia],
  ssr: false,
});
