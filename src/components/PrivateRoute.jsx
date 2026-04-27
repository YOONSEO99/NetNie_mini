import { onAuthStateChanged } from "firebase/auth";
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { auth } from "../firebase/config";

function PrivateRoute({ children }) {
    const [status, setStatus] = useState('loading')

    useEffect(() => {
        const unsub = onAuthStateChanged(auth, (u) => {
            setStatus(u ? 'ok' : 'no')
        })
        return () => unsub()
    }, [])

    if (status === 'loading') {
        return (
            <div className="min-h-screen bg-[#0A0E18] flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-[#BAC8D8] border-t-transparent rounded-full animate-spin" />
            </div>
        )
    }

    return status ==='ok' ? children:<Navigate to="/" replace />
}

export default PrivateRoute