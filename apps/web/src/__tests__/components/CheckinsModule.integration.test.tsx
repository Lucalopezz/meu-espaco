import type { BodyCheckinsResponse } from '@meu-espaco/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CheckinsModule } from '../../components/profile/CheckinsModule';

describe('Integration (web) — Evolução & Check-ins físicos criptografados', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('exibe estado vazio com modelos ilustrativos de frente/costas, status AES-256-GCM e backup desligado', async () => {
    const emptyResponse: BodyCheckinsResponse = {
      checkins: [],
      totalPhotos: 0,
      totalDays: 0,
      encryptedAtRest: true,
      customKeyConfigured: true,
      backupIncludeMedia: false,
    };

    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify(emptyResponse), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );

    render(
      <CheckinsModule
        onOpenWeightModal={vi.fn()}
        onOpenCheckinsTutorial={vi.fn()}
      />
    );

    expect(await screen.findByText(/Registre seu primeiro check-in físico/i)).toBeInTheDocument();
    expect(screen.getByText(/Armazenamento local criptografado \(AES-256-GCM\)/i)).toBeInTheDocument();
    expect(screen.getByText(/somente local/i)).toBeInTheDocument();
    expect(screen.getByAltText(/Exemplo ilustrativo de postura de frente/i)).toHaveAttribute(
      'src',
      '/guides/06-checkin-exemplo-frente.jpg'
    );
    expect(screen.getByAltText(/Exemplo ilustrativo de postura de costas/i)).toHaveAttribute(
      'src',
      '/guides/07-checkin-exemplo-costas.jpg'
    );
  });

  it('exibe linha do tempo vinculada ao peso e permite comparar duas datas lado a lado', async () => {
    const user = userEvent.setup();
    const populated: BodyCheckinsResponse = {
      totalPhotos: 2,
      totalDays: 2,
      encryptedAtRest: true,
      customKeyConfigured: true,
      backupIncludeMedia: false,
      checkins: [
        {
          logDate: '2026-12-28',
          weightKg: 74.8,
          weightLogId: 'wl_2',
          weightFasting: true,
          weightNotes: 'Semana 5',
          movingAvg7dKg: 75.0,
          photos: [
            {
              id: 'chk_2',
              logDate: '2026-12-28',
              pose: 'front',
              mimeType: 'image/jpeg',
              sizeBytes: 240_000,
              notes: 'Mais seco',
              createdAt: '2026-12-28T07:30:00.000Z',
              url: '/api/profile/checkins/photos/chk_2',
            },
          ],
        },
        {
          logDate: '2026-12-01',
          weightKg: 77.2,
          weightLogId: 'wl_1',
          weightFasting: true,
          weightNotes: 'Início',
          movingAvg7dKg: 77.4,
          photos: [
            {
              id: 'chk_1',
              logDate: '2026-12-01',
              pose: 'front',
              mimeType: 'image/jpeg',
              sizeBytes: 230_000,
              notes: 'Ponto inicial',
              createdAt: '2026-12-01T07:30:00.000Z',
              url: '/api/profile/checkins/photos/chk_1',
            },
          ],
        },
      ],
    };

    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify(populated), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );

    render(
      <CheckinsModule
        onOpenWeightModal={vi.fn()}
        onOpenCheckinsTutorial={vi.fn()}
      />
    );

    expect(await screen.findByText(/28\/12\/2026/i)).toBeInTheDocument();
    expect(screen.getByText(/74,8 kg/i)).toBeInTheDocument();
    expect(screen.getByText(/Média 7d: 75,0 kg/i)).toBeInTheDocument();

    // Abre comparador Antes vs. Depois
    await user.click(screen.getByRole('button', { name: /Comparar datas/i }));
    expect(screen.getByText(/Comparador Antes vs\. Depois/i)).toBeInTheDocument();
    expect(screen.getByText(/27 dias/i)).toBeInTheDocument();
    expect(screen.getByText(/-2,4 kg/i)).toBeInTheDocument();
  });
});
