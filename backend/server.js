import app from "./app.js";
// TODO: remove this
const AWS_KEY = "AKIAIOSFODNN7EXAMPLE";  // This is a fake AWS key format
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API ready on http://localhost:${PORT}`));
