import { connection } from 'next/server';
import App from '../src/App.jsx';

export default async function HomePage() {
  await connection();
  return <App />;
}
