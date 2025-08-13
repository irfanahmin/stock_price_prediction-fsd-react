const mongoose = require("mongoose");

const StockHistorySchema = new mongoose.Schema({
  symbol: { type: String, required: true, unique: true },
  history: { type: Array, required: true },
});

module.exports = mongoose.model("StockHistory", StockHistorySchema);
