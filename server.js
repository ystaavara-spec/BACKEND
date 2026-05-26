const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// SINX Protocol Core
function sinxEncode(str, key = "SINX") {
  let result = "";
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i) ^ key.charCodeAt(i % key.length);
    result += ("0" + code.toString(16)).slice(-2);
  }
  return result;
}

function verifySinxAuth(timestamp, authHeader) {
  const parts = (authHeader || '').split('.');
  if (parts.length !== 2 || parts[0] !== timestamp) return false;
  let expected = "";
  const key = "SINX";
  for (let i = 0; i < timestamp.length; i++) {
    const code = timestamp.charCodeAt(i) ^ key.charCodeAt(i % key.length);
    expected += ("0" + code.toString(16)).slice(-2);
  }
  return parts[1] === expected;
}

app.get('/api.php', (req, res) => {
  const file = req.query.file;
  const t = req.query._t;
  const auth = req.headers['x-sinx-auth'];

  if (!auth || !verifySinxAuth(t, auth)) {
    return res.status(403).send("SINX: Auth failed");
  }

  if (file === "assetindexer") {
    // ★★★ DATA ASSETINDEXER ★★★
    // Ovay eto izay tianao ho valiny
    const data = JSON.stringify({
      status: "ok",
      assets: [
        { id: 1, name: "weapon_ak47", hash: "a1b2c3d4", size: 2048 },
        { id: 2, name: "skin_dragon", hash: "e5f6g7h8", size: 4096 },
        { id: 3, name: "map_city", hash: "i9j0k1l2", size: 8192 }
      ],
      timestamp: Date.now()
    });

    const hexData = sinxEncode(data);
    return res.send(`SINX${hexData}END`);
  }

  res.status(404).send("SINX: Unknown endpoint");
});

app.listen(PORT, () => console.log(`SINX Proxy running on port ${PORT}`));