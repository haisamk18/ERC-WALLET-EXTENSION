import { useState } from "react";
import { ethers } from "ethers";
import abiJson from "./SimpleAccount.json";

const abi = abiJson.abi;
const CONTRACT_ADDRESS = "0x9CaF4eef6810220Fa657f19Ed147af43940262AE"; // Replace with your contract

function App() {
  const [account, setAccount] = useState("");
  const [contract, setContract] = useState(null);
  const [userBalance, setUserBalance] = useState("0");
  const [contractBalance, setContractBalance] = useState("0");

  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [sendTo, setSendTo] = useState("");
  const [sendAmount, setSendAmount] = useState("");

  const [statusSmartWalletSend, setStatusSmartWalletSend] = useState("");
  const [statusMetaMaskSend, setStatusMetaMaskSend] = useState("");
  const [statusFundWallet, setStatusFundWallet] = useState("");

  const connectWallet = async () => {
    if (!window.ethereum) return alert("Please install MetaMask");
    const provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();
    const userAddress = await signer.getAddress();
    setAccount(userAddress);

    const instance = new ethers.Contract(CONTRACT_ADDRESS, abi, signer);
    setContract(instance);
    fetchUserBalance(provider, userAddress);
    fetchContractBalance(provider);
  };

  const fetchUserBalance = async (provider, userAddress) => {
    const bal = await provider.getBalance(userAddress);
    setUserBalance(ethers.formatEther(bal));
  };

  const fetchContractBalance = async (provider) => {
    const bal = await provider.getBalance(CONTRACT_ADDRESS);
    setContractBalance(ethers.formatEther(bal));
  };

  const sendETHFromSmartWallet = async () => {
    if (!contract || !to || !amount) return;
    try {
      setStatusSmartWalletSend("⏳ Sending...");
      const value = ethers.parseEther(amount);
      const tx = await contract.execute(to, value, "0x");
      await tx.wait();
      setStatusSmartWalletSend("✅ Sent!");
      setTo(""); setAmount("");
      const provider = new ethers.BrowserProvider(window.ethereum);
      fetchUserBalance(provider, account);
      fetchContractBalance(provider);
    } catch (err) {
      setStatusSmartWalletSend(`❌ Failed: ${err.message}`);
    }
  };

  const sendFromMetaMask = async () => {
    if (!sendTo || !sendAmount) return;
    try {
      setStatusMetaMaskSend("⏳ Sending...");
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const tx = await signer.sendTransaction({
        to: sendTo,
        value: ethers.parseEther(sendAmount),
      });
      await tx.wait();
      setStatusMetaMaskSend("✅ Sent!");
      setSendTo(""); setSendAmount("");
      fetchUserBalance(provider, account);
    } catch (err) {
      setStatusMetaMaskSend(`❌ Failed: ${err.message}`);
    }
  };

  const fundSmartWallet = async () => {
    try {
      setStatusFundWallet("⏳ Funding...");
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const tx = await signer.sendTransaction({
        to: CONTRACT_ADDRESS,
        value: ethers.parseEther("0.01"),
      });
      await tx.wait();
      setStatusFundWallet("✅ Funded!");
      fetchUserBalance(provider, account);
      fetchContractBalance(provider);
    } catch (err) {
      setStatusFundWallet(`❌ Failed: ${err.message}`);
    }
  };

  return (
    <div style={mainBackground}>
      <div style={header}><span role="img">🧠</span> Smart Wallet dApp</div>
      <div style={layout}>
        {/* Left: Wallet Info */}
        <div style={cardLeft}>
          <button style={button} onClick={connectWallet}>🔌 Connect</button>
          <p><strong>Connected:</strong> {account}</p>
          <p>👤 MetaMask: <strong>{userBalance} ETH</strong></p>
          <p>🧾 Contract: <strong>{contractBalance} ETH</strong></p>
          <button style={button} onClick={fundSmartWallet}>💸 Fund Wallet (0.01 ETH)</button>
          <p style={status}>{statusFundWallet}</p>
        </div>

        {/* Right: Tx Cards */}
        <div style={rightPanel}>
          <div style={cardRight}>
            <h3>📤 Send from Smart Wallet</h3>
            <input style={input} placeholder="To address" value={to} onChange={e => setTo(e.target.value)} />
            <input style={input} placeholder="Amount (ETH)" value={amount} onChange={e => setAmount(e.target.value)} />
            <button style={button} onClick={sendETHFromSmartWallet}>🚀 Send</button>
            <p style={status}>{statusSmartWalletSend}</p>
          </div>

          <div style={cardRight}>
            <h3>📤 Send from MetaMask</h3>
            <input style={input} placeholder="To address" value={sendTo} onChange={e => setSendTo(e.target.value)} />
            <input style={input} placeholder="Amount (ETH)" value={sendAmount} onChange={e => setSendAmount(e.target.value)} />
            <button style={button} onClick={sendFromMetaMask}>🚀 Send</button>
            <p style={status}>{statusMetaMaskSend}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Styles

const mainBackground = {
  minHeight: "100vh",
  background: "radial-gradient(circle at top left, #0f0c29, #302b63, #24243e)",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  padding: "30px",
  fontFamily: "Arial, sans-serif",
  color: "#fff",
};

const header = {
  fontSize: "2rem",
  marginBottom: "30px",
  fontWeight: "bold",
  textAlign: "center",
  background: "rgba(255, 255, 255, 0.1)",
  padding: "10px 20px",
  borderRadius: "10px",
  backdropFilter: "blur(10px)",
};

const layout = {
  display: "flex",
  justifyContent: "center",
  gap: "30px",
  flexWrap: "wrap",
  width: "100%",
  maxWidth: "1200px",
};

const cardLeft = {
  flex: "1 1 300px",
  maxWidth: "350px",
  background: "rgba(255, 255, 255, 0.1)",
  borderRadius: "16px",
  backdropFilter: "blur(12px)",
  padding: "20px",
  boxShadow: "0 8px 32px rgba(31, 38, 135, 0.3)",
  border: "1px solid rgba(255, 255, 255, 0.2)",
};

const rightPanel = {
  flex: "2 1 600px",
  display: "flex",
  flexDirection: "column",
  gap: "20px",
};

const cardRight = {
  background: "rgba(255, 255, 255, 0.1)",
  borderRadius: "16px",
  backdropFilter: "blur(12px)",
  padding: "20px",
  boxShadow: "0 8px 32px rgba(31, 38, 135, 0.3)",
  border: "1px solid rgba(255, 255, 255, 0.2)",
};

const button = {
  marginTop: "10px",
  padding: "10px 16px",
  background: "#00c9ff",
  border: "none",
  borderRadius: "8px",
  color: "#000",
  fontWeight: "bold",
  cursor: "pointer",
};

const input = {
  marginTop: "10px",
  padding: "10px",
  width: "100%",
  borderRadius: "6px",
  border: "1px solid #ccc",
  background: "#222",
  color: "#fff",
};

const status = {
  marginTop: "10px",
  fontSize: "0.9rem",
  minHeight: "20px",
};

export default App;
