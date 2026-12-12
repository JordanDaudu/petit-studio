import { ExternalLink } from 'lucide-react'
export function Help() {
  return (
    <article className="panel help">
      <h2>Using Petit Studio</h2>
      <ol>
        <li>Type a caption or open a template.</li>
        <li>
          Select text to style it. With no selection, a color or gradient
          applies to the whole caption.
        </li>
        <li>
          Check the preview and budget. Optimize if the caption is too long.
        </li>
        <li>
          Copy the caption and paste it into the MiniCorner post description in
          Petit Planet.
        </li>
      </ol>
      <h2>MiniCorner compatibility</h2>
      <p>
        Launch-week players reported inline HEX colors in December 2026. The
        companion tool’s author reported a 92-unit limit and tested specific
        symbols in-game. We have not independently tested a game client.
      </p>
      <table>
        <thead>
          <tr>
            <th>Formatting</th>
            <th>Studio behavior</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Color</td>
            <td>
              Persistent <code>{'<#RGB>'}</code> or <code>{'<#RRGGBB>'}</code>{' '}
              prefixes use 6 or 9 units.
            </td>
          </tr>
          <tr>
            <td>Line break</td>
            <td>
              <code>{'<br>'}</code> uses 4 units. Literal newline behavior is
              unknown.
            </td>
          </tr>
          <tr>
            <td>Default color</td>
            <td>
              Approximate brown reset <code>{'<#432>'}</code>. Reports on
              closing tags conflict.
            </td>
          </tr>
          <tr>
            <td>Unicode</td>
            <td>
              Provisional UTF-16 count. An emoji can use multiple units. Glyph
              availability varies.
            </td>
          </tr>
          <tr>
            <td>Other destinations</td>
            <td>
              Profile, chat, signs and Star Notes have insufficient evidence for
              this export profile.
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        The cream caption paper and wrap width are approximations. The
        illustrated scenery is original. Theme changes affect the studio
        interface.
      </p>
      <p>
        <a href="https://www.reddit.com/r/PetitPlanet/comments/1ygdsg8/how_are_people_posting_colored_text_in_mini_corner/">
          Launch-week player reports <ExternalLink size={13} />
        </a>{' '}
        ·{' '}
        <a href="https://github.com/SamLJackson2/minicorner-colorer">
          Reference editor
        </a>{' '}
        ·{' '}
        <a href="https://github.com/JordanDaudu/petit-studio/blob/main/docs/compatibility-matrix.md">
          Evidence matrix and dates
        </a>
      </p>
      <h2>Install and work offline</h2>
      <p>
        Open the published site once online. On supporting Chromium browsers use
        the address-bar install option or the browser menu. On iOS Safari, use
        Share → Add to Home Screen. Other browsers can bookmark the site.
        Offline use is ready after the service worker finishes caching.
      </p>
      <h2>Your privacy</h2>
      <p>
        Captions, images, favorites, and drafts stay in this browser. Share
        links include the caption in the URL fragment. Anyone with the link can
        read it. Export a library backup before clearing browser data.
      </p>
      <p>
        Petit Studio is an unofficial fan project and is unaffiliated with
        HoYoverse.
      </p>
    </article>
  )
}
