import { AuthForm } from '@/components/Client';
export default function Page({ searchParams }) {
  return <><h2 style={{textAlign:'center'}}>Reset your password</h2><AuthForm mode="forgot" next={searchParams?.next} />
  </>;
}
