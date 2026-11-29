import { Link } from 'react-router-dom'
import logo from '../../assets/logos/logo.svg?no-inline'
import logoWhite from '../../assets/logos/logo-white.svg?no-inline'
import { useCompany } from '../../config/CompanyProvider'

export function Brand({ to = '/', light = false, onNavigate }: { to?: string; light?: boolean; onNavigate?: () => void }) {
  const company = useCompany()
  const approvedLogo = company.publicAgency?.logoUrl
  return (
    <Link to={to} onClick={onNavigate} className={`inline-flex min-w-0 items-center gap-2 rounded-sm leading-tight ${light ? 'text-white' : 'text-primary'}`}>
      {approvedLogo ? <img src={approvedLogo} alt="" className="h-8 w-auto max-w-16 shrink-0 object-contain" /> : (
        <img src={light ? logoWhite : logo} alt="" width={42} height={36} className="h-7 w-8 shrink-0 sm:h-9 sm:w-[42px]" />
      )}
      <span className="grid min-w-0 gap-0.5">
        <span className="wrap-anywhere text-[16px] font-bold tracking-tight uppercase sm:text-lg">{company.name}</span>
        <span className="text-[10px] font-semibold tracking-[0.23em]">{company.lockup}</span>
      </span>
    </Link>
  )
}
