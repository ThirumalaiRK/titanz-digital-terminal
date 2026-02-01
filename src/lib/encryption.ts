
/**
 * Titanz Cryptography Engine
 * Simple Base64-based obfuscation + Secret Key salt for sensitive local data.
 * For production, use Web Crypto API or a library like CryptoJS for AES-256.
 * Here we implement a XOR-based encryption for speed and local data privacy.
 */

const SECRET_KEY = "TITANZ_PRO_ENCRYPTION_KEY_2026";

export const encryptData = (text: string): string => {
    let result = "";
    for (let i = 0; i < text.length; i++) {
        result += String.fromCharCode(text.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length));
    }
    return btoa(result);
};

export const decryptData = (encoded: string): string => {
    try {
        const text = atob(encoded);
        let result = "";
        for (let i = 0; i < text.length; i++) {
            result += String.fromCharCode(text.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length));
        }
        return result;
    } catch (e) {
        return "";
    }
};

/**
 * Secure Session Manager Wrapper
 */
export const secureStorage = {
    setItem: (key: string, value: string) => {
        localStorage.setItem(key, encryptData(value));
    },
    getItem: (key: string): string | null => {
        const val = localStorage.getItem(key);
        if (!val) return null;
        return decryptData(val);
    },
    removeItem: (key: string) => {
        localStorage.removeItem(key);
    }
};
