import { useState } from "react"
import { login } from "../firebase/auth"
import { useNavigate } from "react-router-dom"

function Login() {

    const [employeeId, setEmployeeId] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleLogin = async (e) => {
        e.preventDefault()
        setError('')

        try {
            const email = `${employeeId}@netnie.com`
            await login(email, password)
            navigate('/dashboard')
        } catch (err) {
            setError('Check your employeeId or password')
            console.error(err)
        }
    }

    return (
        <div className="bg-[#0A0E18] h-screen flex items-center justify-center">
            <div className="bg-[#0E141C] border border-[#182230] rounded-2xl p-8 w-full max-w-md">

                {/* 로고 */}
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-9 h-9 bg-[#BAC8D8] rounded-xl flex items-center justify-center font-bold text-[#0C1018] text-sm">
                        N
                    </div>
                    <span className="text-[#F2F6FA] font-bold text-xl">NetNie_mini</span>
                </div>

                {/* 타이틀 */}
                <h1 className="text-[#F2F6FA] text-2xl font-bold mb-1">Login</h1>
                <p className="text-[#4A6070] text-sm mb-8">Input your employeedId and password</p>

                {/* 폼 */}
                <form onSubmit={handleLogin} className="flex flex-col gap-4">

                    {/* 사번 입력 */}
                    <div className="flex flex-col gap-2">
                        <label className="text-[#BAC8D8] text-sm font-medium">EmployeeId</label>
                        <input
                            type="text"
                            placeholder="Input your EmployeeId"
                            value={employeeId}
                            onChange={(e) => setEmployeeId(e.target.value)}
                            className="bg-[#182230] border border-[#1E2A35] rounded-xl px-4 py-3 text-[#F2F6FA] text-sm outline-none focus:border-[#BAC8D8] placeholder-[#4A6070]"
                        />
                    </div>

                    {/* 비밀번호 입력 */}
                    <div className="flex flex-col gap-2">
                        <label className="text-[#BAC8D8] text-sm font-medium">Password</label>
                        <input
                            type="password"
                            placeholder="Input your PW"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="bg-[#182230] border border-[#1E2A35] rounded-xl px-4 py-3 text-[#F2F6FA] text-sm outline-none focus:border-[#BAC8D8] placeholder-[#4A6070]"
                        />
                    </div>

                    {/* 에러 메시지 */}
                    {error && (
                        <p className="text-red-400 text-sm">{error}</p>
                    )}

                    {/* 로그인 버튼 */}
                    <button
                        type="submit"
                        className="bg-[#BAC8D8] text-[#0C1018] font-bold py-3 rounded-xl mt-2 hover:bg-[#D0DCE8] transition-colors"
                    >
                        Login
                    </button>

                    {/* 회원가입 링크 */}
                    <p className="text-[#4A6070] text-sm text-center">
                        Don't you have an account?{' '}
                        <span
                            onClick={() => navigate('/register')}
                            className="text-[#BAC8D8] cursor-pointer hover:underline"
                        >
                            Register
                        </span>
                    </p>

                </form>
            </div>
        </div>
    )
}

export default Login