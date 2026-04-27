import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

// ── IP 계산 유틸 ───────────────────────────────────────────
function ipToInt(ip) {
  return ip.split('.').reduce((acc, oct) => (acc << 8) + parseInt(oct), 0) >>> 0
}

function intToIp(int) {
  return [24, 16, 8, 0].map(shift => (int >>> shift) & 0xff).join('.')
}

function isValidIp(ip) {
  const parts = ip.split('.')
  if (parts.length !== 4) return false
  return parts.every(p => {
    const n = Number(p)
    return p !== '' && !isNaN(n) && n >= 0 && n <= 255
  })
}

function isPrivateIp(ip) {
  const n = ipToInt(ip)
  return (
    (n >= ipToInt('10.0.0.0')    && n <= ipToInt('10.255.255.255'))  ||
    (n >= ipToInt('172.16.0.0')  && n <= ipToInt('172.31.255.255'))  ||
    (n >= ipToInt('192.168.0.0') && n <= ipToInt('192.168.255.255'))
  )
}

function getCidrFromIp(ip) {
  const n = ipToInt(ip)
  // 클래스 기반 기본 CIDR 추정
  if ((n >>> 24) < 128)  return 8   // Class A
  if ((n >>> 24) < 192)  return 16  // Class B
  return 24                          // Class C
}

function calcSubnet(ip, cidr) {
  const maskInt  = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0
  const ipInt    = ipToInt(ip)
  const network  = (ipInt & maskInt) >>> 0
  const broadcast = (network | (~maskInt >>> 0)) >>> 0
  const firstHost = cidr >= 31 ? network  : network + 1
  const lastHost  = cidr >= 31 ? broadcast : broadcast - 1
  const hostCount = cidr >= 31 ? (cidr === 32 ? 1 : 2) : Math.pow(2, 32 - cidr) - 2

  return {
    subnetMask: intToIp(maskInt),
    networkAddr: intToIp(network),
    broadcastAddr: intToIp(broadcast),
    firstHost: intToIp(firstHost),
    lastHost: intToIp(lastHost),
    hostCount,
  }
}

// ── 컴포넌트 ───────────────────────────────────────────────
const inputCls = "bg-[#182230] border border-[#1E2A35] rounded-xl px-3 py-2.5 text-[#F2F6FA] text-sm outline-none focus:border-[#BAC8D8] placeholder-[#4A6070]"

function ResultRow({ label, value, accent }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-[#1E2A35] last:border-0">
      <span className="text-[#4A6070] text-xs">{label}</span>
      <span className={`text-xs font-mono font-semibold ${accent || 'text-[#BAC8D8]'}`}>{value}</span>
    </div>
  )
}

function IPTool() {
  const navigate = useNavigate()
  const [ip, setIp]       = useState('')
  const [cidr, setCidr]   = useState('')
  const [result, setResult] = useState(null)
  const [error, setError]   = useState('')

  const handleCalc = () => {
    setError('')
    setResult(null)

    if (!isValidIp(ip)) {
      setError('Input the valid IP address (EX: 192.168.1.1)')
      return
    }

    const cidrNum = cidr === '' ? getCidrFromIp(ip) : parseInt(cidr)
    if (isNaN(cidrNum) || cidrNum < 0 || cidrNum > 32) {
      setError('CIDR must be between 0 and 32')
      return
    }

    const calc   = calcSubnet(ip, cidrNum)
    const priv   = isPrivateIp(ip)

    setResult({
      ip,
      cidr: cidrNum,
      isPrivate: priv,
      ...calc,
    })
  }

  const handleReset = () => {
    setIp(''); setCidr(''); setResult(null); setError('')
  }

  // IP 입력 시 자동으로 점(.) 삽입
  const handleIpChange = (val) => {
    // 숫자와 점만 허용
    const cleaned = val.replace(/[^0-9.]/g, '')
    setIp(cleaned)
  }

  return (
    <div className="min-h-screen bg-[#0A0E18] flex items-center justify-center p-6">
      <div className="w-full max-w-md flex flex-col gap-4">

        {/* 헤더 */}
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/dashboard')} className="text-[#4A6070] hover:text-[#BAC8D8] transition-colors text-xs">
            ← Back
          </button>
          <div className="flex-1" />
          <span className="text-[#4A6070] text-[10px] uppercase tracking-wider">IP Tool</span>
        </div>

        {/* 입력 카드 */}
        <div className="bg-[#0E141C] border border-[#182230] rounded-2xl p-6 flex flex-col gap-4">
          <h1 className="text-[#F2F6FA] font-semibold text-base">🌐 Subnet Calculating</h1>

          <div className="flex flex-col gap-1">
            <label className="text-[#BAC8D8] text-xs">IP Address</label>
            <input
              value={ip}
              onChange={(e) => handleIpChange(e.target.value)}
              placeholder="192.168.1.100"
              className={`${inputCls} w-full`}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[#BAC8D8] text-xs">
              CIDR prefix <span className="text-[#4A6070]">(Leave empty for automatic class-based calculation.)</span>
            </label>
            <div className="flex items-center gap-2">
              <span className="text-[#4A6070] text-sm">/</span>
              <input
                value={cidr}
                onChange={(e) => setCidr(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="24"
                maxLength={2}
                className={`${inputCls} w-24`}
              />
            </div>
          </div>

          {error && <p className="text-[#F87171] text-xs">{error}</p>}

          <div className="flex gap-2">
            <button
              onClick={handleCalc}
              className="flex-1 bg-[#BAC8D8] text-[#0C1018] font-semibold text-sm py-2.5 rounded-xl hover:bg-[#D0DCE8] transition-colors"
            >
              Calculation
            </button>
            <button
              onClick={handleReset}
              className="px-4 border border-[#1E2A35] text-[#6A8898] text-sm py-2.5 rounded-xl hover:border-[#BAC8D8] transition-colors"
            >
              Reset
            </button>
          </div>
        </div>

        {/* 결과 카드 */}
        {result && (
          <div className="bg-[#0E141C] border border-[#182230] rounded-2xl p-6 flex flex-col gap-1">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[#F2F6FA] font-semibold text-sm">Result</h2>
              <span className={`text-[10px] px-2.5 py-1 rounded-lg font-semibold ${
                result.isPrivate
                  ? 'bg-[#1A2A3A] text-[#BAC8D8]'
                  : 'bg-[#2A1A1A] text-[#F87171]'
              }`}>
                {result.isPrivate ? '🔒 Private IP' : '🌍 Public IP'}
              </span>
            </div>

            <ResultRow label="Input IP"          value={`${result.ip} / ${result.cidr}`} accent="text-[#F2F6FA]" />
            <ResultRow label="Subnet Mask"     value={result.subnetMask} />
            <ResultRow label="Network Address"     value={result.networkAddr} />
            <ResultRow label="Broadcast Address" value={result.broadcastAddr} />
            <ResultRow label="First Host"   value={result.firstHost} />
            <ResultRow label="Last Host"    value={result.lastHost} />
            <ResultRow
              label="The number of available hosts"
              value={result.hostCount.toLocaleString() + ' hosts'}
              accent="text-[#4ADE80]"
            />
          </div>
        )}

        {/* 참고 카드 */}
        <div className="bg-[#0E141C] border border-[#182230] rounded-2xl p-5">
          <p className="text-[#4A6070] text-[10px] uppercase tracking-wider font-semibold mb-3">For reference: Private IP Address</p>
          <div className="flex flex-col gap-1.5">
            {[
              { range: '10.0.0.0 / 8',       hosts: '16,777,214', cls: 'Class A' },
              { range: '172.16.0.0 / 12',    hosts: '1,048,574',  cls: 'Class B' },
              { range: '192.168.0.0 / 16',   hosts: '65,534',     cls: 'Class C' },
            ].map(({ range, hosts, cls }) => (
              <div key={range} className="flex items-center justify-between">
                <span className="text-[#BAC8D8] text-xs font-mono">{range}</span>
                <div className="flex gap-3">
                  <span className="text-[#4A6070] text-[10px]">{cls}</span>
                  <span className="text-[#4A6070] text-[10px]">{hosts}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}

export default IPTool