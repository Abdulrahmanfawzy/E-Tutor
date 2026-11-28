"use client";

import { useState } from "react";
import { deleteAccount } from "./profile";

export default function DeleteAccountModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const close = () => {
    if (loading) return;
    setPassword("");
    setError(null);
    onClose();
  };

  async function handleDelete() {
    if (!password) {
      setError("Enter your password to confirm.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await deleteAccount(password);
      localStorage.removeItem("token");
      window.location.href = "/login";
    } catch (err) {
      setError((err as Error).message); // e.g. wrong password
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-md bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        
       
<p className="mt-2 semi-bold text-lg ">
    Enter your password to delete your account 
</p>
        <input
          type="password"
          value={password}
          onChange={(e) => {
            setError(null);
            setPassword(e.target.value);
          }}
          placeholder="Enter your password"
          autoFocus
          className="mt-4 w-full border border-[#E9EAF0] px-4 py-3 text-sm outline-none placeholder:text-[#8C94A3] focus:border-red-500"
        />
 <p className="mt-2 text-xs text-[#6E7485]">
          your account
          and data are permanently removed.
        </p>
        {error && <p className="mt-2 text-sm text-red-500">{error}</p>}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={close}
            disabled={loading}
            className="bg-[#F5F7FA] px-6 py-3 text-sm font-semibold text-[#4E5566] hover:bg-[#E9EAF0] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="bg-red-500 px-6 py-3 text-sm font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Deleting..." : "Delete Account"}
          </button>
        </div>
      </div>
    </div>
  );
}