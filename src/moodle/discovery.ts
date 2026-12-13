import type { MoodleClient } from "./client.js";
import { MoodleError } from "./errors.js";
import type { MoodleSiteInfo } from "./types.js";

/**
 * Discovers Moodle site context, authenticated user ID, version, and
 * available external service functions via `core_webservice_get_site_info`.
 */
export class MoodleDiscovery {
  private cachedSiteInfo: MoodleSiteInfo | null = null;

  constructor(private readonly client: MoodleClient) {}

  public async getSiteInfo(forceRefresh = false): Promise<MoodleSiteInfo> {
    if (this.cachedSiteInfo && !forceRefresh) {
      return this.cachedSiteInfo;
    }

    const info = await this.client.call<MoodleSiteInfo>("core_webservice_get_site_info");
    this.cachedSiteInfo = info;
    return info;
  }

  public async getUserId(): Promise<number> {
    const info = await this.getSiteInfo();
    return info.userid;
  }

  public async getAvailableFunctions(): Promise<Set<string>> {
    const info = await this.getSiteInfo();
    return new Set((info.functions ?? []).map((fn) => fn.name));
  }

  public async hasFunction(wsfunction: string): Promise<boolean> {
    const fns = await this.getAvailableFunctions();
    // If Moodle returns an empty functions list (rare restricted config), allow the call to attempt and fail naturally
    if (fns.size === 0) {
      return true;
    }
    return fns.has(wsfunction);
  }

  public async assertFunctionAvailable(wsfunction: string): Promise<void> {
    const available = await this.hasFunction(wsfunction);
    if (!available) {
      throw new MoodleError(
        `Moodle external service does not expose '${wsfunction}'. Add '${wsfunction}' to your Moodle External Service to use this capability.`,
        {
          code: "UNSUPPORTED_FUNCTION",
          wsfunction,
        }
      );
    }
  }

  public clearCache(): void {
    this.cachedSiteInfo = null;
  }
}
