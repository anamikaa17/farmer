import crypto from "crypto";
import nacl from "tweetnacl";

export function generateKeyPair() {
  const kp = nacl.sign.keyPair();
  return {
    publicKey: Buffer.from(kp.publicKey).toString("base64"),
    privateKey: Buffer.from(kp.secretKey).toString("base64")
  };
}

export function encrypt(text, masterKey) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(
    "aes-256-cbc",
    Buffer.from(masterKey, "hex"),
    iv
  );

  let encrypted = cipher.update(text, "utf-8", "hex");
  encrypted += cipher.final("hex");

  return iv.toString("hex") + ":" + encrypted;
}

export function didFromPublicKey(pub) {
  return "did:key:" + pub;
}
