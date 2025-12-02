import { GoogleLogin } from '@react-oauth/google';

export default function Login() {
  const handleSuccess = (credentialResponse: any) => {
    // Enviar token para backend para validar sessão/login
    console.log(credentialResponse);
  };

  const handleError = () => {
    console.log('Login failed');
  };

  return (
    <div>
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={handleError}
      />
    </div>
  );
}
