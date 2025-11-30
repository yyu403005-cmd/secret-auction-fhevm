import { ethers } from "hardhat";

async function main() {
  console.log("🚀 Deploying SecretAuction contract...");

  const SecretAuction = await ethers.getContractFactory("SecretAuction");
  const secretAuction = await SecretAuction.deploy();

  await secretAuction.waitForDeployment();

  const address = await secretAuction.getAddress();

  console.log("✅ SecretAuction deployed to:", address);
  console.log("\n📝 Update your .env.local with:");
  console.log(`NEXT_PUBLIC_CONTRACT_ADDRESS=${address}`);
  console.log("\n🔗 View on Etherscan:");
  console.log(`https://sepolia.etherscan.io/address/${address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

