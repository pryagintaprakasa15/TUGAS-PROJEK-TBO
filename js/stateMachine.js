/**
 * Definisi Formal Deterministic Finite Automata (DFA)
 * M = (Q, Sigma, delta, q0, F)
 * Q     = { q0, q1, q2, q3, q4, q5, q_err }
 * Sigma = { a, c, p, s, d }
 * q0    = q0
 * F     = { q5 }
 */

const DFA_DEFINITION = {
  states: ["q0", "q1", "q2", "q3", "q4", "q5", "q_err"],
  alphabet: ["a", "c", "p", "s", "d"],
  initialState: "q0",
  acceptStates: ["q5"],

  stateMeta: {
    q0: {
      title: "State Awal: q0 (Keranjang Kosong)",
      desc: "Belum ada produk dipilih. Tambahkan kopi (simbol a) untuk masuk ke state q1.",
      nextHint: "Pilih produk kopi di atas (simbol a) untuk mengisi keranjang.",
      recommendedSymbol: "a"
    },
    q1: {
      title: "State q1 (Produk di Keranjang)",
      desc: "Keranjang sudah terisi. Anda bisa menambah kopi lagi (a) atau lanjut Checkout (c).",
      nextHint: "Klik tombol Checkout Pesanan (simbol c) untuk mengunci pesanan.",
      recommendedSymbol: "c"
    },
    q2: {
      title: "State q2 (Menunggu Pembayaran)",
      desc: "Pesanan telah di-checkout. Silakan selesaikan pembayaran (simbol p).",
      nextHint: "Klik tombol Bayar Pesanan (simbol p) untuk memverifikasi pembayaran.",
      recommendedSymbol: "p"
    },
    q3: {
      title: "State q3 (Pembayaran Terverifikasi)",
      desc: "Dana diterima. Penjual siap mengirimkan paket kopi (simbol s).",
      nextHint: "Klik tombol Kirim Paket (simbol s) untuk mengirim pesanan ke kurir.",
      recommendedSymbol: "s"
    },
    q4: {
      title: "State q4 (Paket Dalam Pengiriman)",
      desc: "Pesanan sedang dikirim. Konfirmasi penerimaan barang (simbol d) untuk menyelesaikan.",
      nextHint: "Klik tombol Terima Pesanan (simbol d) untuk mencapai Final State q5.",
      recommendedSymbol: "d"
    },
    q5: {
      title: "Final State: q5 (Transaksi Selesai — ACCEPTED)",
      desc: "String input diterima oleh DFA! Siklus pesanan e-commerce selesai secara valid.",
      nextHint: "Transaksi selesai. Tekan 'Reset Simulasi' di pojok kanan atas untuk mengulang.",
      recommendedSymbol: null
    },
    q_err: {
      title: "Dead State: q_err (Transaksi Ditolak — REJECTED)",
      desc: "Terjadi pelanggaran urutan state DFA! Input tidak valid pada state sebelumnya.",
      nextHint: "Mesin terkunci di q_err. Tekan 'Reset Simulasi' untuk memulai ulang dari q0.",
      recommendedSymbol: null
    }
  },

  transitions: {
    q0:    { a: "q1",    c: "q_err", p: "q_err", s: "q_err", d: "q_err" },
    q1:    { a: "q1",    c: "q2",    p: "q_err", s: "q_err", d: "q_err" },
    q2:    { a: "q_err", c: "q_err", p: "q3",    s: "q_err", d: "q_err" },
    q3:    { a: "q_err", c: "q_err", p: "q_err", s: "q4",    d: "q_err" },
    q4:    { a: "q_err", c: "q_err", p: "q_err", s: "q_err", d: "q5"    },
    q5:    { a: "q_err", c: "q_err", p: "q_err", s: "q_err", d: "q_err" },
    q_err: { a: "q_err", c: "q_err", p: "q_err", s: "q_err", d: "q_err" }
  }
};

class OrderDFA {
  constructor() {
    this.reset();
  }

  reset() {
    this.currentState = DFA_DEFINITION.initialState;
    this.inputHistory = [];
    this.lastTransition = null;
    this.errorReason = "";
  }

  step(symbol) {
    if (!DFA_DEFINITION.alphabet.includes(symbol)) {
      return { state: this.currentState, valid: false };
    }

    const prevState = this.currentState;
    const nextState = DFA_DEFINITION.transitions[prevState][symbol];

    this.inputHistory.push(symbol);
    this.lastTransition = { from: prevState, symbol, to: nextState };
    this.currentState = nextState;

    if (nextState === "q_err" && prevState !== "q_err") {
      this.errorReason = `Input '${symbol}' tidak diizinkan saat berada pada state ${prevState}.`;
    }

    return {
      from: prevState,
      symbol,
      to: nextState,
      isAccepted: DFA_DEFINITION.acceptStates.includes(nextState),
      isError: nextState === "q_err"
    };
  }
}
