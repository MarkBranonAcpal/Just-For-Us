import { AuthForm } from '@/components/Client';
export default function Page({ searchParams }) {
  return <><h2 style={{textAlign:'center'}}>Welcome back</h2><AuthForm mode="login" next={searchParams?.next} />
  <p className="mut" style={{textAlign:"center"}}><a href="/forgot">Forgot password?</a> · <a href={'/register' + (searchParams?.next ? '?next=' + encodeURIComponent(searchParams.next) : '')}>New here?</a></p></>;
}
