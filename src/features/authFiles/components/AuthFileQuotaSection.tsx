import { QuotaErrorMessage } from '@/features/quota/components/QuotaErrorMessage';
import { useCallback } from 'react';
import { QuotaCachedLabel } from '@/features/quota/components/QuotaCachedLabel';
import { useQuotaActions } from '@/features/quota/hooks/useQuotaActions';
import { useTranslation } from 'react-i18next';
import type { AuthFileItem, ClaudeQuotaState } from '@/types';
import { getQuotaCacheKey } from '@/utils/quota/identity';
import { isRuntimeOnlyAuthFile, type QuotaProviderType } from '@/features/authFiles/constants';
import { Button } from '@/components/ui/Button';
import { IconRefreshCw } from '@/components/ui/icons';
import { bindQuotaClasses } from '@/features/quota/types';
import { QUOTA_ADAPTERS } from '@/features/quota/providers';
import { hasClaudeUsageData } from '@/features/quota/providers/claude/data';
import { useFileQuotaState } from '@/features/quota/hooks/useFileQuotaState';
import { useRefreshFileQuota } from '@/features/quota/hooks/useRefreshFileQuota';
import styles from './AuthFileQuota.module.scss';

/** Bind the auth-file host's compact styles to the quota rendering contract. */
const compactQuotaClasses = bindQuotaClasses(styles, 'AuthFileQuota.module.scss');

export type AuthFileQuotaSectionProps = {
  file: AuthFileItem;
  quotaType: QuotaProviderType;
  disableControls: boolean;
};

export function AuthFileQuotaSection(props: AuthFileQuotaSectionProps) {
  const { file, quotaType, disableControls } = props;
  const { t } = useTranslation();
  const { resetQuota, resettingQuotaName } = useQuotaActions(disableControls);
  const adapter = QUOTA_ADAPTERS[quotaType];
  const cacheKey = getQuotaCacheKey(file);
  const resettingQuota = resettingQuotaName === cacheKey;

  const quota = useFileQuotaState(file, quotaType);
  const retainedClaudeUsage =
    quotaType === 'claude' && hasClaudeUsageData(quota as ClaudeQuotaState | undefined);

  const refreshQuota = useRefreshFileQuota(disableControls, resettingQuota ? cacheKey : null);
  const refreshQuotaForFile = useCallback(() => {
    if (isRuntimeOnlyAuthFile(file)) return;
    void refreshQuota(file, adapter);
  }, [adapter, file, refreshQuota]);

  const quotaStatus = quota?.status ?? 'idle';
  const canRefreshQuota = !disableControls && !file.disabled && !resettingQuota;
  const canUseResetQuota = canRefreshQuota && quotaStatus !== 'loading';
  // Idle state already renders a clickable "click to refresh" prompt; only offer the
  // explicit refresh button once quota has been requested so it can be refreshed again.
  const showRefreshQuotaAction = quotaStatus !== 'idle';
  const showResetQuotaAction = quota !== undefined && Boolean(adapter.canResetQuota?.(quota));
  const resetQuotaAction =
    adapter.resetQuota && showResetQuotaAction ? (
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className={styles.quotaResetCreditButton}
        onClick={() => {
          if (!isRuntimeOnlyAuthFile(file)) resetQuota(file, adapter);
        }}
        disabled={!canUseResetQuota}
        loading={resettingQuota}
        title={t('codex_quota.reset_button')}
        aria-label={t('codex_quota.reset_button')}
      >
        {!resettingQuota && <IconRefreshCw size={14} />}
        {t('codex_quota.reset_button')}
      </Button>
    ) : undefined;

  return (
    <div className={styles.quotaSection}>
      {quotaStatus === 'loading' ? (
        <div className={styles.quotaMessage}>{t(`${adapter.i18nPrefix}.loading`)}</div>
      ) : quotaStatus === 'idle' ? (
        <button
          type="button"
          className={`${styles.quotaMessage} ${styles.quotaMessageAction}`}
          onClick={refreshQuotaForFile}
          disabled={!canRefreshQuota}
        >
          {t(`${adapter.i18nPrefix}.idle`)}
        </button>
      ) : quotaStatus === 'error' && quota ? (
        <div className={styles.quotaError}>
          <QuotaErrorMessage quota={quota} i18nPrefix={adapter.i18nPrefix} />
        </div>
      ) : quota && !retainedClaudeUsage ? (
        <adapter.Body quota={quota} classes={compactQuotaClasses} />
      ) : !retainedClaudeUsage ? (
        <div className={styles.quotaMessage}>{t(`${adapter.i18nPrefix}.idle`)}</div>
      ) : null}
      {retainedClaudeUsage && quota && <adapter.Body quota={quota} classes={compactQuotaClasses} />}
      {quotaStatus === 'success' && (
        <QuotaCachedLabel quota={quota} className={styles.quotaMessage} />
      )}
      {(showRefreshQuotaAction || resetQuotaAction) && (
        <div className={styles.quotaCardActions}>
          {resetQuotaAction}
          {showRefreshQuotaAction && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className={styles.quotaResetCreditButton}
              onClick={refreshQuotaForFile}
              disabled={!canRefreshQuota || quotaStatus === 'loading'}
              loading={quotaStatus === 'loading'}
              title={t('auth_files.quota_refresh_hint')}
            >
              {quotaStatus !== 'loading' && <IconRefreshCw size={14} />}
              {t('auth_files.quota_refresh_single')}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
