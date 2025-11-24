import CryptoJS from "crypto-js";
import { privateKey, publicKey } from "../env";
import JSEncrypt from "jsencrypt";

const generateKey = () => {
  const randomKey = CryptoJS.lib.WordArray.random(16); // Generate a random 128-bit key
  const keyHex = randomKey.toString(CryptoJS.enc.Hex); // Convert the key to a hexadecimal string
  return keyHex;
};

// Encrypt
const encrypt = (data, KEY) => CryptoJS.AES.encrypt(data, KEY).toString();

// Decrypt
const decrypt = (encryptedData, EKEY) =>
  CryptoJS.AES.decrypt(encryptedData, RSAdecrypt(EKEY)).toString(
    CryptoJS.enc.Utf8
  );

const RSAencrypt = (AES_KEY) => {
  const crypt = new JSEncrypt();
  crypt.setPublicKey(publicKey);
  const encrypted = crypt.encrypt(AES_KEY);
  return encrypted;
};

const RSAdecrypt = (encryptedText) => {
  const crypt = new JSEncrypt();
  crypt.setPrivateKey(privateKey);
  const decrypted = crypt.decrypt(encryptedText);
  return decrypted;
};

export { encrypt, decrypt, RSAencrypt, generateKey };
