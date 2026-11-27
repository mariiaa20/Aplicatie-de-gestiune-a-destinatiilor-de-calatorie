import app from "./app.js";

// Pornește serverul. Aplicația (rutele, middleware-urile) e construită în app.js,
// separat, ca să poată fi folosită și fără să ocupe un port (de exemplu în teste).
const PORT = Number(process.env.PORT) || 3001;

app.listen(PORT, () => {
  console.log(`API pornit pe http://localhost:${PORT}`);
});
