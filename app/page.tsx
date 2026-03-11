'use client';

import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

const CONTRACT_ADDRESS = "0xd9145CCE52D386f254917e481eB44e9943F39138";
const ABI = [
    "function addMedia(string memory _title, string memory _imageUrl) public",
    "function deleteMedia(uint256 _id) public",
    "function getAllMedia() public view returns (tuple(uint256 id, string title, string imageUrl, address owner, bool isDeleted)[])",
    "event MediaCreated(uint256 id, string title, string imageUrl, address owner)",
    "event MediaDeleted(uint256 id)"
];

export default function MediaPage() {
    const [items, setItems] = useState<any[]>([]);
    const [title, setTitle] = useState('');
    const [url, setUrl] = useState('');
    const [account, setAccount] = useState('');

    async function getContract() {
        if (!window.ethereum) return null;
        const provider = new ethers.providers.Web3Provider(window.ethereum as any);
        const signer = provider.getSigner();
        setAccount(await signer.getAddress());
        return new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
    }

    async function loadMedia() {
        const contract = await getContract();
        if (contract) {
            const data = await contract.getAllMedia();
            setItems(data.filter((m: any) => !m.isDeleted));
        }
    }
    useEffect(() => {
        loadMedia();

        const subscribeToEvents = async () => {
            const contract = await getContract();
            if (!contract) return;

            contract.on("MediaCreated", (id, title, imageUrl, owner) => {
                console.log("Нова картинка додана!");
                loadMedia(); 
            });
            contract.on("MediaDeleted", (id) => {
                loadMedia();
            });
        };

        subscribeToEvents();

        return () => {
            getContract().then(contract => contract?.removeAllListeners());
        };
    }, []);

    async function handleUpload() {
        const contract = await getContract();
        if (contract && title && url) {
            const tx = await contract.addMedia(title, url);
            await tx.wait();
            setTitle(''); setUrl('');
        }
    }

    async function handleDelete(id: number) {
        const contract = await getContract();
        if (contract) {
            const tx = await contract.deleteMedia(id);
            await tx.wait();
        }
    }

    return (
        <div className="p-8 max-w-5xl mx-auto font-sans">
            <h1 className="text-3xl font-bold mb-8">Media Gallery DApp</h1>

            {/* Форма додавання */}
            <div className="bg-gray-50 p-6 rounded-xl border mb-10 flex gap-4 items-end">
                <div className="flex-1">
                    <label className="block text-sm mb-1">Назва</label>
                    <input className="w-full border p-2 rounded" value={title} onChange={e => setTitle(e.target.value)} />
                </div>
                <div className="flex-1">
                    <label className="block text-sm mb-1">URL зображення</label>
                    <input className="w-full border p-2 rounded" value={url} onChange={e => setUrl(e.target.value)} />
                </div>
                <button onClick={handleUpload} className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700">
                    Додати
                </button>
            </div>

            {/* Відображення картками */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {items.map((item) => (
                    <div key={item.id.toString()} className="border rounded-xl overflow-hidden shadow-sm bg-white flex flex-col">
                        <img src={item.imageUrl} alt={item.title} className="w-full h-48 object-cover bg-gray-200" />
                        <div className="p-4 flex-1">
                            <h3 className="font-bold text-lg">{item.title}</h3>
                            <p className="text-xs text-gray-400 truncate mt-1">Власник: {item.owner}</p>
                        </div>
                        <div className="p-4 border-t bg-gray-50 flex justify-between items-center">
                            <span className="text-xs font-bold text-indigo-600">ID: {item.id.toString()}</span>
                            {item.owner.toLowerCase() === account.toLowerCase() && (
                                <button 
                                    onClick={() => handleDelete(item.id)}
                                    className="text-red-500 text-sm hover:underline"
                                >Видалити</button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}