import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth, db } from '../firebase/config'
import { doc, getDoc, setDoc } from 'firebase/firestore'

function Profile() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', employeeId: '', role: '', position: '' })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  
  // TODO 1: user가 세팅되면 Firestore에서 프로필 불러오기
  useEffect(() => {
    const user = auth.currentUser
    if (!user) return
    const load = async() =>{
        const snap = await getDoc(doc(db,'users',user.uid))
        if(snap.exists()) setForm(snap.data())
    }
    load()
    // 여기서 getDoc 사용해서 users/{user.uid} 읽어오기
    // snap.exists() 확인 후 setForm 호출
  }, [])

  // TODO 2: 저장 함수 작성
  const handleSave = async () => {
    setSaving(true)
    setMessage('')
    try{
        const { name, employeeId, role, position } = form 
        await setDoc(doc(db,'users',user.uid),{ name, employeeId, role, position },{merge:true})
        setMessage('✓ Saved successfully!')

    }catch(err){
        setMessage('Faild to save :'+ err.message)
    }finally{
        setSaving(false)
    }
    // setSaving(true) → setDoc → 메시지 표시 → setSaving(false)
  }

  const fields = [
    { label: 'name',   key: 'name',        placeholder: 'Mike Lee' },
    { label: 'employeeId',   key: 'employeeId',  placeholder: '202601' },
    { label: 'role',   key: 'role',        placeholder: 'Network Engineer' },
    { label: 'position',   key: 'position',        placeholder: 'Leader' },
  ]

  return (
    <div className="min-h-screen bg-[#0A0E18] flex items-center justify-center p-6">
      <div className="bg-[#0E141C] border border-[#182230] rounded-2xl p-8 w-full max-w-md">
        <button onClick={() => navigate('/dashboard')} className="text-[#4A6070] text-xs mb-6 hover:text-[#BAC8D8]">
          ← Back
        </button>
        <h1 className="text-[#F2F6FA] font-semibold text-lg mb-6">Profile</h1>

        {/* 이메일 표시 (수정 불가) */}
        <div className="flex flex-col gap-1 mb-3">
          <label className="text-[#BAC8D8] text-xs">Email</label>
          <div className="bg-[#182230] border border-[#1E2A35] rounded-xl px-3 py-2.5 text-[#4A6070] text-sm">
            {auth.currentUser?.email}
          </div>
        </div>

        {fields.map(({ label, key, placeholder }) => (
          <div key={key} className="flex flex-col gap-1 mb-3">
            <label className="text-[#BAC8D8] text-xs">{label}</label>
            <input
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              placeholder={placeholder}
              className="bg-[#182230] border border-[#1E2A35] rounded-xl px-3 py-2.5 text-[#F2F6FA] text-sm outline-none focus:border-[#BAC8D8] placeholder-[#4A6070]"
            />
          </div>
        ))}

        {message && (
          <p className={`text-xs mb-3 ${message.includes('✓') ? 'text-[#4ADE80]' : 'text-[#F87171]'}`}>
            {message}
          </p>
        )}

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-[#BAC8D8] text-[#0C1018] font-semibold text-sm py-2.5 rounded-xl hover:bg-[#D0DCE8] transition-colors disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </div>
  )
}

export default Profile