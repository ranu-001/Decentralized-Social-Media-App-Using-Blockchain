const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());

  // Check if we're on Mainnet network
  const network = await hre.ethers.provider.getNetwork();
  //TOKEN ICO CONTRACT
  if (network.chainId === 137) {
    // Deploy SocialMediaDapp Contract
    console.log("\nDeploying SocialMediaDapp contract...");
    const SocialMediaDapp = await hre.ethers.getContractFactory(
      "SocialMediaDapp"
    );
    const socialMediaDapp = await SocialMediaDapp.deploy();

    await socialMediaDapp.deployed();

    console.log("\nDeployment Successful!");
    console.log("------------------------");
    console.log(
      "NEXT_PUBLIC_SocialMediaDapp_ADDRESS:",
      socialMediaDapp.address
    );
    console.log("NEXT_PUBLIC_OWNER_ADDRESS:", deployer.address);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
