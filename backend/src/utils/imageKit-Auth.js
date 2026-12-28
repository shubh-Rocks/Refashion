import crypto from "crypto";

export default function createImagekitUploadAuth({
  privateKey = process.env.IMAGEKIT_PRIVATE_KEY,
  publicKey = process.env.IMAGEKIT_PUBLIC_KEY,
  urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT,
  expireInSeconds = 600,
} = {}) {
  if (!privateKey || !publicKey || !urlEndpoint) {
    throw new Error("Missing ImageKit environment variables");
  }

  const token = crypto.randomUUID();

  const expire = Math.floor(Date.now() / 1000) + expireInSeconds;

  const signature = crypto
    .createHmac("sha1", privateKey)
    .update(`${token}${expire}`)
    .digest("hex");

  return { token, expire, signature, publicKey, urlEndpoint };
}
