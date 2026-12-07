import { AuthForm } from '@/components/Client';
export default function Page({ searchParams }) {
  return <><h2 style={{textAlign:'center'}}>Create your account</h2><AuthForm mode="register" next={searchParams?.next} />
  </>;
}
