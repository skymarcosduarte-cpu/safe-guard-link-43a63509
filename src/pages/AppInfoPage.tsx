// Pantalla de Información: versión y build.
// Sirve para confirmar en el teléfono que se instaló la compilación correcta.

import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BackToHomeButton } from '@/components/BackToHomeButton';
import { APP_VERSION, BUILD_NUMBER, BUILD_TIME, GIT_SHA, CI_RUN_ID, GITHUB_REPO } from '@/lib/versionCheck';
import { getPlatform, isNative } from '@/lib/capacitor';

const Row: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex items-center justify-between gap-4 border-b border-border py-2 last:border-0">
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className="text-right text-sm font-semibold">{value}</span>
  </div>
);

type CiVerification =
  | { status: 'checking' }
  | { status: 'match'; remoteSha: string }
  | { status: 'mismatch'; remoteSha: string }
  | { status: 'unavailable' };

const AppInfoPage: React.FC = () => {
  const [ci, setCi] = useState<CiVerification>({ status: 'checking' });

  // Verificación automática: compara el SHA compilado con el último commit de main en GitHub.
  useEffect(() => {
    if (!GIT_SHA) {
      setCi({ status: 'unavailable' });
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `https://api.github.com/repos/${GITHUB_REPO}/commits?per_page=1`,
          { headers: { Accept: 'application/vnd.github+json' } },
        );
        if (!res.ok) throw new Error(String(res.status));
        const data = (await res.json()) as { sha?: string }[];
        const remoteSha = data?.[0]?.sha || '';
        if (cancelled) return;
        setCi(
          remoteSha && remoteSha === GIT_SHA
            ? { status: 'match', remoteSha }
            : { status: 'mismatch', remoteSha },
        );
      } catch {
        if (!cancelled) setCi({ status: 'unavailable' });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4 pb-24">
      <Helmet>
        <title>Información de la app | M.A.T.S.</title>
        <meta
          name="description"
          content="Versión instalada y número de compilación de M.A.T.S."
        />
        <link rel="canonical" href="https://mats-app.com/info" />
      </Helmet>

      <BackToHomeButton onClick={() => { window.location.href = '/'; }} />

      <h1 className="text-2xl font-extrabold">Información de la app</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Versión instalada</CardTitle>
        </CardHeader>
        <CardContent>
          <Row label="Versión" value={<Badge className="text-sm">v{APP_VERSION}</Badge>} />
          <Row label="Build" value={BUILD_NUMBER} />
          <Row label="Compilado" value={new Date(BUILD_TIME).toLocaleString()} />
          <Row label="Plataforma" value={isNative() ? `Nativa (${getPlatform()})` : 'Web / PWA'} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Origen de la compilación (GitHub / CI)</CardTitle>
        </CardHeader>
        <CardContent>
          <Row
            label="Commit SHA"
            value={
              GIT_SHA ? (
                <span className="font-mono text-xs">{GIT_SHA.slice(0, 7)}</span>
              ) : (
                <span className="text-muted-foreground">—</span>
              )
            }
          />
          <Row
            label="Run de CI"
            value={
              CI_RUN_ID ? (
                <a
                  className="font-mono text-xs text-primary underline"
                  href={`https://github.com/${GITHUB_REPO}/actions/runs/${CI_RUN_ID}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  #{CI_RUN_ID}
                </a>
              ) : (
                <span className="text-muted-foreground">—</span>
              )
            }
          />
          <Row
            label="Verificación"
            value={
              ci.status === 'checking' ? (
                <Badge variant="secondary">Verificando…</Badge>
              ) : ci.status === 'match' ? (
                <Badge>Coincide con main ✅</Badge>
              ) : ci.status === 'mismatch' ? (
                <Badge variant="destructive">
                  Distinto de main ({ci.remoteSha.slice(0, 7)})
                </Badge>
              ) : (
                <Badge variant="secondary">No verificable</Badge>
              )
            }
          />
          {GIT_SHA && (
            <p className="mt-2 text-xs text-muted-foreground">
              Commit completo: <span className="font-mono">{GIT_SHA}</span>
            </p>
          )}
          {!GIT_SHA && (
            <p className="mt-2 text-xs text-muted-foreground">
              Esta build no trae el commit inyectado (compilación local o anterior al cambio).
              Compila desde GitHub Actions para verificar el origen.
            </p>
          )}
        </CardContent>
      </Card>

    </main>
  );
};

export default AppInfoPage;
