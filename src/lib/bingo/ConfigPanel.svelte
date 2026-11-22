<script lang="ts">
	import { bingo, MAX_BALLS_PRESETS } from './state.svelte';

	let {
		open = $bindable(false)
	}: {
		open?: boolean;
	} = $props();

	function close() {
		open = false;
	}

	function applyMax(value: number) {
		if (value === bingo.maxBalls) return;
		if (bingo.count > 0) {
			const ok = confirm(
				'Cambiar el número de bolas ajusta la partida al nuevo rango. ¿Continuar?'
			);
			if (!ok) return;
		}
		bingo.setMaxBalls(value);
	}

	function onPreset(value: number) {
		applyMax(value);
	}

	function onMaxCommit(event: Event) {
		const target = event.currentTarget as HTMLInputElement;
		applyMax(Number(target.value));
		target.value = String(bingo.maxBalls);
	}

	function onBackdrop(event: MouseEvent) {
		if (event.target === event.currentTarget) close();
	}

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && open) close();
	}
</script>

<svelte:window onkeydown={onKeydown} />

{#if open}
	<div class="backdrop" role="presentation" onclick={onBackdrop}>
		<div
			class="panel"
			role="dialog"
			aria-modal="true"
			aria-labelledby="config-title"
		>
			<header class="panel-head">
				<h2 id="config-title">Configurar bingo</h2>
				<button type="button" class="text-btn" onclick={close}>Cerrar</button>
			</header>

			<section class="field">
				<p class="label" id="max-label">Bolas (1–{bingo.maxBalls})</p>
				<div class="presets" role="group" aria-labelledby="max-label">
					{#each MAX_BALLS_PRESETS as preset (preset)}
						<button
							type="button"
							class={['chip', bingo.maxBalls === preset && 'active']}
							onclick={() => onPreset(preset)}
						>
							{preset}
						</button>
					{/each}
				</div>
				<label class="input-row">
					<span class="hint">Máximo</span>
					<input
						type="number"
						min="10"
						max="90"
						value={bingo.maxBalls}
						onchange={onMaxCommit}
						onblur={onMaxCommit}
					/>
				</label>
			</section>

			<section class="field">
				<label class="toggle">
					<input
						type="checkbox"
						checked={bingo.voiceEnabled}
						onchange={(e) => bingo.setVoiceEnabled(e.currentTarget.checked)}
					/>
					<span>Voz en español</span>
				</label>
				<label class="toggle">
					<input
						type="checkbox"
						checked={bingo.announceDigits}
						disabled={!bingo.voiceEnabled}
						onchange={(e) => bingo.setAnnounceDigits(e.currentTarget.checked)}
					/>
					<span>Decir también los dígitos</span>
				</label>
				<label class="toggle">
					<input
						type="checkbox"
						checked={bingo.announceRhymes}
						disabled={!bingo.voiceEnabled}
						onchange={(e) => bingo.setAnnounceRhymes(e.currentTarget.checked)}
					/>
					<span>Decir rimas</span>
				</label>
			</section>
		</div>
	</div>
{/if}

<style>
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: 40;
		display: grid;
		align-items: end;
		justify-items: center;
		padding: 1rem;
		background: rgb(15 61 62 / 0.35);
		backdrop-filter: blur(2px);
	}

	.panel {
		width: min(100%, 24rem);
		max-height: min(88dvh, 36rem);
		overflow: auto;
		padding: 1.25rem 1.25rem 1.5rem;
		border-radius: 1.25rem 1.25rem 1rem 1rem;
		background: var(--color-cream);
		color: var(--color-ink);
		box-shadow: 0 -8px 40px rgb(15 61 62 / 0.18);
		display: flex;
		flex-direction: column;
		gap: 1.35rem;
	}

	.panel-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.panel-head h2 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 1.35rem;
		font-weight: 800;
		letter-spacing: -0.02em;
		color: var(--color-teal);
	}

	.field {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		text-align: left;
	}

	.label {
		margin: 0;
		font-family: var(--font-body);
		font-weight: 700;
		font-size: 0.95rem;
		color: var(--color-teal);
	}

	.presets {
		display: flex;
		gap: 0.5rem;
	}

	.chip {
		border: none;
		border-radius: 0.75rem;
		padding: 0.55rem 1rem;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1rem;
		color: var(--color-teal);
		background: rgb(15 61 62 / 0.08);
		transition:
			background-color 0.15s var(--ease-out),
			color 0.15s var(--ease-out);
	}

	.chip.active {
		background: var(--color-teal);
		color: var(--color-cream);
	}

	.input-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		font-size: 0.95rem;
		color: var(--color-ink-muted);
	}

	.input-row input {
		width: 5.5rem;
		border: none;
		border-radius: 0.65rem;
		padding: 0.55rem 0.7rem;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1.05rem;
		text-align: center;
		color: var(--color-teal);
		background: rgb(15 61 62 / 0.08);
	}

	.toggle {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		font-family: var(--font-body);
		font-weight: 600;
		font-size: 1rem;
		color: var(--color-ink);
	}

	.toggle input {
		width: 1.15rem;
		height: 1.15rem;
		accent-color: var(--color-teal);
	}

	.toggle:has(input:disabled) {
		opacity: 0.45;
	}

	.text-btn {
		border: none;
		background: transparent;
		color: var(--color-teal);
		font-family: var(--font-body);
		font-weight: 700;
		font-size: 0.95rem;
		padding: 0.35rem 0.25rem;
	}

	@media (min-width: 640px) {
		.backdrop {
			align-items: center;
		}

		.panel {
			border-radius: 1.25rem;
		}
	}
</style>
