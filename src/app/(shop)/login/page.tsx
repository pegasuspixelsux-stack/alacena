import { Suspense } from "react";
import { CustomerLogin } from "./customer-login";

export default function LoginPage() {
  return (
    <Suspense>
      <CustomerLogin />
    </Suspense>
  );
}
