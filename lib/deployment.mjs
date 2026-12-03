// Solidity's standard IPFS metadata digest changes with source formatting and
// build paths. Ignore only that digest; preserve executable bytes, compiler
// version, metadata structure and constructor arguments in the comparison.
const normalizeDigest = (code) =>
  code
    .toLowerCase()
    .replace(
      /(a2646970667358221220)[0-9a-f]{64}(64736f6c6343[0-9a-f]{6}0033)$/,
      "$1" + "0".repeat(64) + "$2",
    );

export function deploymentInputMatches(input, bytecode, encodedArgs) {
  const args = encodedArgs.slice(2).toLowerCase();
  if (!input.toLowerCase().endsWith(args)) return false;
  const deployedCreation = input.slice(0, input.length - args.length);
  return normalizeDigest(deployedCreation) === normalizeDigest(bytecode);
}
