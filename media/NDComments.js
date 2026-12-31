/*
 * NDComments - the self-hosted comment widget for nickdl.site.
 * No Valine/Waline/LeanCloud script is loaded. Responses are rendered only
 * after server-side Markdown rendering and HTML sanitization.
 */
(function () {
  'use strict';

  var DEFAULT_SERVER = 'https://waline.nickdl.site/.netlify/functions/comment';
  var MAX_COMMENT = 10000;
  var PAGE_SIZE = 15;
  var VALINE_EMOJI_BASE = 'https://img.t.sinajs.cn/t4/appstyle/expression/ext/normal/';
  var VALINE_EMOJI = {
    "smile": "e3/2018new_weixioa02_org.png",
    "lovely": "09/2018new_keai_org.png",
    "happy": "1e/2018new_taikaixin_org.png",
    "clap": "6e/2018new_guzhang_thumb.png",
    "whee": "33/2018new_xixi_thumb.png",
    "haha": "8f/2018new_haha_thumb.png",
    "laugh and cry": "4a/2018new_xiaoku_thumb.png",
    "wink": "43/2018new_jiyan_org.png",
    "greddy": "fa/2018new_chanzui_org.png",
    "awkward": "a3/2018new_heixian_thumb.png",
    "sweat": "28/2018new_han_org.png",
    "pick nose": "9a/2018new_wabi_thumb.png",
    "hum": "7c/2018new_heng_thumb.png",
    "angry": "f6/2018new_nu_thumb.png",
    "grievance": "a5/2018new_weiqu_thumb.png",
    "poor": "96/2018new_kelian_org.png",
    "disappoint": "aa/2018new_shiwang_thumb.png",
    "sad": "ee/2018new_beishang_org.png",
    "tear": "6e/2018new_leimu_org.png",
    "no way": "83/2018new_kuxiao_org.png",
    "shy": "c1/2018new_haixiu_org.png",
    "dirt": "10/2018new_wu_thumb.png",
    "love you": "f6/2018new_aini_org.png",
    "kiss": "2c/2018new_qinqin_thumb.png",
    "amorousness": "9d/2018new_huaxin_org.png",
    "longing": "c9/2018new_chongjing_org.png",
    "desire": "3e/2018new_tianping_thumb.png",
    "bad laugh": "4d/2018new_huaixiao_org.png",
    "blackness": "9e/2018new_yinxian_org.png",
    "laugh without word": "2d/2018new_xiaoerbuyu_org.png",
    "titter": "71/2018new_touxiao_org.png",
    "cool": "c4/2018new_ku_org.png",
    "not easy": "aa/2018new_bingbujiandan_thumb.png",
    "think": "30/2018new_sikao_org.png",
    "question": "b8/2018new_ningwen_org.png",
    "no idea": "2a/2018new_wenhao_thumb.png",
    "dizzy": "07/2018new_yun_thumb.png",
    "bomb": "a2/2018new_shuai_thumb.png",
    "bone": "a1/2018new_kulou_thumb.png",
    "be quiet": "b0/2018new_xu_org.png",
    "shut up": "62/2018new_bizui_org.png",
    "stupid": "dd/2018new_shayan_org.png",
    "surprise": "49/2018new_chijing_org.png",
    "vomit": "08/2018new_tu_org.png",
    "cold": "40/2018new_kouzhao_thumb.png",
    "sick": "3b/2018new_shengbing_thumb.png",
    "bye": "fd/2018new_baibai_thumb.png",
    "look down on": "da/2018new_bishi_org.png",
    "white eye": "ef/2018new_landelini_org.png",
    "left hum": "43/2018new_zuohengheng_thumb.png",
    "right hum": "c1/2018new_youhengheng_thumb.png",
    "crazy": "17/2018new_zhuakuang_org.png",
    "scold": "87/2018new_zhouma_thumb.png",
    "hit on face": "cb/2018new_dalian_org.png",
    "wow": "ae/2018new_ding_org.png",
    "fan": "86/2018new_hufen02_org.png",
    "money": "a2/2018new_qian_thumb.png",
    "yawn": "55/2018new_dahaqian_org.png",
    "sleepy": "3c/2018new_kun_thumb.png",
    "sleep": "e2/2018new_shuijiao_thumb.png",
    "watermelon": "01/2018new_chigua_thumb.png",
    "doge": "a1/2018new_doge02_org.png",
    "dog": "22/2018new_erha_org.png",
    "cat": "7b/2018new_miaomiao_thumb.png",
    "thumb": "e6/2018new_zan_org.png",
    "good": "8a/2018new_good_org.png",
    "ok": "45/2018new_ok_org.png",
    "yeah": "29/2018new_ye_thumb.png",
    "shack hand": "e9/2018new_woshou_thumb.png",
    "bow": "e7/2018new_zuoyi_org.png",
    "come": "42/2018new_guolai_thumb.png",
    "punch": "86/2018new_quantou_thumb.png"
  };
  var DEFAULT_PLACEHOLDER = '欢迎大家留言，记得填写昵称哦！\n如果后续需要与我保持联系的话，记得填写邮箱！\n这里可以 Ctrl + V 粘贴小的图片。';
  var MAX_IMAGE_BYTES = 1.5 * 1024 * 1024;
  var MAX_TOTAL_IMAGE_BYTES = 3 * 1024 * 1024;
  var MAX_IMAGES = 4;
  var IMAGE_DATA_RE = /data:image\/(?:png|jpe?g|gif|webp|avif);base64,[A-Za-z0-9+/=]+/gi;
  var IMAGE_TYPES = { 'image/png': true, 'image/jpeg': true, 'image/jpg': true, 'image/gif': true, 'image/webp': true, 'image/avif': true };
  var IDENTITY_KEY = 'ndc-identity-v1';
  var PENDING_PREFIX = 'ndc-pending-v1:';
  var messages = {
    nick_required: '请先填写昵称。',
    comment_required: '写点什么再发送吧。',
    comment_too_long: '评论太长了，请控制在 10000 字以内。',
    invalid_mail: '邮箱格式看起来不正确。',
    invalid_link: '个人网站需要是有效的 http(s) 地址。',
    link_too_long: '个人网站地址太长了。',
    invalid_parent: '要回复的评论已不存在，请刷新后再试。',
    invalid_path: '当前页面地址无效，无法留言。',
    invalid_origin: '当前页面无权访问评论服务。',
    payload_too_large: '内容太大了，请缩短后再试。',
    unsupported_image: '仅支持 PNG、JPG、GIF、WebP、AVIF 图片。',
    image_too_large: '单张图片不能超过 1.5 MB。',
    too_many_images: '一条评论最多附加 4 张图片。',
    images_too_large: '图片总大小不能超过 3 MB，请减少图片或换小一点的图片。',
    invalid_image: '图片数据无效，请重新选择。',
    image_read_failed: '读取图片失败，请重试。',
    internal_error: '评论服务暂时不可用，请稍后再试。',
    network: '无法连接评论服务，请检查网络后再试。'
  };

  function svgIcon(name) {
    var paths = {
      refresh: '<path d="M20 11a8.1 8.1 0 0 0-14.9-4A8 8 0 0 0 5 17M4 4v5h5M4 13a8.1 8.1 0 0 0 14.9 4A8 8 0 0 0 19 7m1 13v-5h-5"/>',
      send: '<path d="m22 2-7 20-4-9-9-4Zm0 0L11 13"/>',
      image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
      smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
  }

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function formatDate(ms) {
    var date = new Date(Number(ms));
    if (!Number.isFinite(date.getTime())) return '';
    var now = new Date();
    var sameYear = date.getFullYear() === now.getFullYear();
    try {
      return new Intl.DateTimeFormat('zh-CN', sameYear
        ? { month: 'short', day: 'numeric' }
        : { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
    } catch (error) {
      return date.toLocaleDateString();
    }
  }

  function fullDate(ms) {
    var date = new Date(Number(ms));
    if (!Number.isFinite(date.getTime())) return '';
    try { return date.toLocaleString('zh-CN', { hour12: false }); }
    catch (error) { return date.toString(); }
  }

  function loadIdentity() {
    try {
      var value = JSON.parse(localStorage.getItem(IDENTITY_KEY) || '{}');
      return value && typeof value === 'object' ? value : {};
    } catch (error) { return {}; }
  }

  function saveIdentity(identity) {
    try { localStorage.setItem(IDENTITY_KEY, JSON.stringify(identity)); } catch (error) { /* storage may be disabled */ }
  }

  function loadPending(path) {
    try {
      var value = JSON.parse(localStorage.getItem(PENDING_PREFIX + path) || '[]');
      return Array.isArray(value) ? value.filter(function (item) { return item && typeof item.id === 'string'; }) : [];
    } catch (error) { return []; }
  }

  function savePending(path, comments) {
    try {
      if (comments.length) localStorage.setItem(PENDING_PREFIX + path, JSON.stringify(comments.slice(-50)));
      else localStorage.removeItem(PENDING_PREFIX + path);
    } catch (error) { /* storage may be disabled */ }
  }

  function init(root) {
    root.classList.add('ndc');
    var server = String(root.getAttribute('data-server') || DEFAULT_SERVER).replace(/\/+$/, '');
    var path = root.getAttribute('data-path') || window.location.pathname;
    var state = { comments: [], pending: loadPending(path), loading: true, replyTo: null, submitting: false, loadError: null, page: 1, totalPages: 0, totalComments: 0, threadCount: 0 };
    var identity = loadIdentity();

    root.innerHTML = [
      '<div class="ndc-header">',
      '  <div><span class="ndc-eyebrow">Guestbook</span><div class="ndc-title-row"><h2 class="ndc-title">留言板</h2><span class="ndc-count" hidden></span></div></div>',
      '  <button type="button" class="ndc-refresh" title="刷新留言" aria-label="刷新留言">' + svgIcon('refresh') + '</button>',
      '</div>',
      '<form class="ndc-form" novalidate>',
      '  <textarea class="ndc-textarea" name="comment" rows="5" placeholder="' + DEFAULT_PLACEHOLDER + '" aria-label="评论内容" required></textarea>',
      '  <div class="ndc-toolbar"><div class="ndc-toolbar-left"><span>支持 Markdown 语法</span><button type="button" class="ndc-emoji-toggle" aria-expanded="false">' + svgIcon('smile') + '<span>表情</span></button><button type="button" class="ndc-upload">' + svgIcon('image') + '<span>上传图片</span></button><input type="file" class="ndc-file" accept="image/png,image/jpeg,image/gif,image/webp,image/avif" multiple hidden><span class="ndc-image-summary" hidden></span></div><span class="ndc-charcount">0 / ' + MAX_COMMENT + '</span></div>',
      '  <div class="ndc-emoji-panel" role="group" aria-label="Valine 默认表情" hidden></div>',
      '  <div class="ndc-identity">',
      '    <input class="ndc-input" name="nick" type="text" maxlength="40" placeholder="昵称 *" aria-label="昵称" autocomplete="nickname" required>',
      '    <input class="ndc-input" name="mail" type="email" maxlength="254" placeholder="邮箱（可选，仅用于头像）" aria-label="邮箱（可选，仅用于头像）" autocomplete="email">',
      '    <input class="ndc-input" name="link" type="url" maxlength="300" placeholder="个人网站（可选）" aria-label="个人网站（可选）" autocomplete="url">',
      '  </div>',
      '  <div class="ndc-hp" aria-hidden="true"><label>请勿填写此项 <input name="website" type="text" tabindex="-1" autocomplete="off"></label></div>',
      '  <div class="ndc-submit-row">',
      '    <span class="ndc-replying" hidden>正在回复 <b class="ndc-replying-name"></b><button type="button" class="ndc-cancel">取消</button></span>',
      '    <span class="ndc-spacer"></span>',
      '    <button type="submit" class="ndc-submit">' + svgIcon('send') + '<span class="ndc-submit-label">发表评论</span></button>',
      '  </div>',
      '</form>',
      '<div class="ndc-notice" role="status" aria-live="polite" hidden></div>',
      '<div class="ndc-list" aria-live="polite" aria-busy="true"></div>',
      '<nav class="ndc-pager" aria-label="评论分页" hidden><button type="button" class="ndc-page-btn ndc-page-prev" aria-label="上一页">‹ 上一页</button><span class="ndc-page-info" aria-live="polite"></span><button type="button" class="ndc-page-btn ndc-page-next" aria-label="下一页">下一页 ›</button></nav>',
      '<div class="ndc-footer"><span>评论数据由本站保存</span><span>Markdown<span class="ndc-footer-dot"></span>无需登录</span></div>'
    ].join('');

    var form = root.querySelector('.ndc-form');
    var textarea = form.elements.comment;
    var nickInput = form.elements.nick;
    var mailInput = form.elements.mail;
    var linkInput = form.elements.link;
    var websiteInput = form.elements.website;
    var submitButton = root.querySelector('.ndc-submit');
    var submitLabel = root.querySelector('.ndc-submit-label');
    var replyBanner = root.querySelector('.ndc-replying');
    var replyName = root.querySelector('.ndc-replying-name');
    var cancelReplyButton = root.querySelector('.ndc-cancel');
    var notice = root.querySelector('.ndc-notice');
    var list = root.querySelector('.ndc-list');
    var count = root.querySelector('.ndc-count');
    var refreshButton = root.querySelector('.ndc-refresh');
    var charCount = root.querySelector('.ndc-charcount');
    var uploadButton = root.querySelector('.ndc-upload');
    var fileInput = root.querySelector('.ndc-file');
    var imageSummary = root.querySelector('.ndc-image-summary');
    var pager = root.querySelector('.ndc-pager');
    var prevPageButton = root.querySelector('.ndc-page-prev');
    var nextPageButton = root.querySelector('.ndc-page-next');
    var pageInfo = root.querySelector('.ndc-page-info');
    var emojiToggle = root.querySelector('.ndc-emoji-toggle');
    var emojiPanel = root.querySelector('.ndc-emoji-panel');

    nickInput.value = typeof identity.nick === 'string' ? identity.nick : '';
    mailInput.value = typeof identity.mail === 'string' ? identity.mail : '';
    linkInput.value = typeof identity.link === 'string' ? identity.link : '';

    function embeddedImages(value) {
      return String(value || '').match(IMAGE_DATA_RE) || [];
    }

    function visibleTextLength(value) {
      return String(value || '').replace(IMAGE_DATA_RE, '').replace(/\s+/g, ' ').trim().length;
    }

    function imageBytes(dataUrl) {
      var base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
      var padding = (base64.match(/=+$/) || [''])[0].length;
      return Math.floor(base64.length * 3 / 4) - padding;
    }

    function updateCount() {
      var images = embeddedImages(textarea.value);
      var length = visibleTextLength(textarea.value);
      charCount.textContent = length + ' / ' + MAX_COMMENT;
      charCount.classList.toggle('ndc-near-limit', length > MAX_COMMENT * 0.9);
      imageSummary.hidden = images.length === 0;
      imageSummary.textContent = images.length ? '已附加 ' + images.length + ' 张图片' : '';
    }

    function showNotice(text, kind) {
      notice.textContent = text || '';
      notice.className = 'ndc-notice' + (kind ? ' ndc-notice--' + kind : '');
      notice.hidden = !text;
    }

    function setReply(comment) {
      state.replyTo = comment || null;
      replyBanner.hidden = !comment;
      if (comment) {
        replyName.textContent = '@' + comment.nick;
        textarea.placeholder = '回复 @' + comment.nick + '……支持 Markdown 语法';
        showNotice('', '');
      } else {
        replyName.textContent = '';
        textarea.placeholder = DEFAULT_PLACEHOLDER;
      }
    }

    function readImage(file) {
      return new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.onload = function () { resolve(String(reader.result)); };
        reader.onerror = function () { reject(new Error('image_read_failed')); };
        reader.readAsDataURL(file);
      });
    }

    function insertAtCursor(text) {
      var start = typeof textarea.selectionStart === 'number' ? textarea.selectionStart : textarea.value.length;
      var end = typeof textarea.selectionEnd === 'number' ? textarea.selectionEnd : start;
      var before = textarea.value.slice(0, start);
      var after = textarea.value.slice(end);
      var prefix = before && !/\n$/.test(before) ? '\n' : '';
      var suffix = after && !/^\n/.test(after) ? '\n' : '';
      var insertion = prefix + text + suffix;
      textarea.value = before + insertion + after;
      var cursor = before.length + insertion.length;
      textarea.focus();
      textarea.setSelectionRange(cursor, cursor);
      updateCount();
    }

    function insertEmoji(name) {
      var start = typeof textarea.selectionStart === 'number' ? textarea.selectionStart : textarea.value.length;
      var end = typeof textarea.selectionEnd === 'number' ? textarea.selectionEnd : start;
      var before = textarea.value.slice(0, start);
      var after = textarea.value.slice(end);
      var insertion = (before && !/\s$/.test(before) ? ' ' : '') + ':' + name + ':' + (after && !/^\s/.test(after) ? ' ' : '');
      textarea.value = before + insertion + after;
      var cursor = before.length + insertion.length;
      textarea.focus();
      textarea.setSelectionRange(cursor, cursor);
      updateCount();
    }

    function validateImages(files) {
      var existing = embeddedImages(textarea.value);
      if (existing.length + files.length > MAX_IMAGES) return 'too_many_images';
      var total = existing.reduce(function (sum, uri) { return sum + imageBytes(uri); }, 0);
      for (var i = 0; i < files.length; i++) {
        var file = files[i];
        if (!IMAGE_TYPES[file.type]) return 'unsupported_image';
        if (!file.size) return 'invalid_image';
        if (file.size > MAX_IMAGE_BYTES) return 'image_too_large';
        total += file.size;
      }
      if (total > MAX_TOTAL_IMAGE_BYTES) return 'images_too_large';
      return '';
    }

    function handleImages(files) {
      files = Array.prototype.slice.call(files || []);
      if (!files.length) return;
      var failure = validateImages(files);
      if (failure) {
        showNotice(messages[failure], 'error');
        fileInput.value = '';
        return;
      }
      uploadButton.disabled = true;
      uploadButton.classList.add('ndc-uploading');
      Promise.all(files.map(readImage)).then(function (dataUrls) {
        var markdown = dataUrls.map(function (uri, index) {
          var file = files[index];
          var type = file.type === 'image/jpg' ? 'image/jpeg' : file.type;
          var normalized = uri.replace(/^data:image\/[a-z0-9.+-]+;/i, 'data:' + type + ';');
          return '![图片](' + normalized + ')';
        }).join('\n');
        insertAtCursor(markdown);
        showNotice('已添加 ' + dataUrls.length + ' 张图片，将随评论一起保存。', 'ok');
      }).catch(function (error) {
        showNotice(messages[error.message] || messages.image_read_failed, 'error');
      }).then(function () {
        uploadButton.disabled = false;
        uploadButton.classList.remove('ndc-uploading');
        fileInput.value = '';
      });
    }

    function avatarNode(comment) {
      var wrap = make('div', 'ndc-avatar');
      var initial = make('span', '', String(comment.nick || '?').trim().slice(0, 1).toUpperCase() || '?');
      wrap.appendChild(initial);
      if (comment.avatar) {
        var image = document.createElement('img');
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        image.referrerPolicy = 'no-referrer';
        image.src = comment.avatar;
        image.addEventListener('error', function () { image.remove(); });
        wrap.appendChild(image);
      }
      return wrap;
    }

    function actionButton(comment) {
      var actions = make('div', 'ndc-actions');
      var reply = make('button', 'ndc-reply-btn', '回复');
      reply.type = 'button';
      reply.setAttribute('aria-label', '回复 ' + comment.nick);
      reply.addEventListener('click', function () {
        setReply(comment);
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(function () { textarea.focus(); }, 250);
      });
      actions.appendChild(reply);
      if (Number(comment.like) > 0) {
        var likes = make('span', 'ndc-likes', '♥ ' + Number(comment.like));
        likes.title = '旧版评论留下的点赞数';
        actions.appendChild(likes);
      }
      return actions;
    }

    function renderComment(comment, childrenOf, depth) {
      var article = make('article', 'ndc-item');
      article.id = 'comment-' + comment.id;
      if (comment.role === 'administrator') article.classList.add('ndc-item--admin');
      article.appendChild(avatarNode(comment));
      var main = make('div', 'ndc-main');
      var meta = make('div', 'ndc-meta');
      var nick;
      if (comment.link) {
        nick = make('a', 'ndc-nick', comment.nick);
        nick.href = comment.link;
        nick.target = '_blank';
        nick.rel = 'noopener noreferrer nofollow';
      } else {
        nick = make('span', 'ndc-nick', comment.nick);
      }
      meta.appendChild(nick);
      if (comment.role === 'administrator') {
        meta.appendChild(make('span', 'ndc-badge', comment.label || '博主'));
      }
      if (Number(comment.sticky) > 0) meta.appendChild(make('span', 'ndc-pin', '置顶'));
      var time = document.createElement('time');
      time.className = 'ndc-date';
      time.dateTime = comment.createdAt || new Date(Number(comment.time)).toISOString();
      time.title = fullDate(comment.time);
      time.textContent = formatDate(comment.time);
      meta.appendChild(time);
      main.appendChild(meta);

      var content = make('div', 'ndc-content');
      // The backend renders Markdown and runs a strict sanitizer before storage.
      content.innerHTML = comment.comment || '';
      main.appendChild(content);
      main.appendChild(actionButton(comment));

      var children = childrenOf.get(comment.id) || [];
      if (children.length) {
        var nested = make('div', 'ndc-children');
        children.forEach(function (child) { nested.appendChild(renderComment(child, childrenOf, depth + 1)); });
        main.appendChild(nested);
      }
      article.appendChild(main);
      return article;
    }

    function render() {
      list.replaceChildren();
      count.hidden = state.totalComments === 0;
      count.textContent = state.totalComments + ' 条';
      list.setAttribute('aria-busy', state.loading ? 'true' : 'false');
      pager.hidden = state.loading || !!state.loadError || state.totalPages <= 1;
      if (state.totalPages > 0) {
        pageInfo.textContent = '第 ' + state.page + ' / ' + state.totalPages + ' 页';
        prevPageButton.disabled = state.loading || state.page <= 1;
        nextPageButton.disabled = state.loading || state.page >= state.totalPages;
      }

      if (state.loading) {
        var loading = make('div', 'ndc-empty', '正在加载留言…');
        loading.setAttribute('role', 'status');
        list.appendChild(loading);
        return;
      }
      if (state.loadError) {
        var errorBox = make('div', 'ndc-empty');
        errorBox.appendChild(make('div', '', '留言暂时加载失败。' + state.loadError));
        var retry = make('button', 'ndc-reply-btn', '重新加载');
        retry.type = 'button';
        retry.style.marginTop = '8px';
        retry.addEventListener('click', refresh);
        errorBox.appendChild(retry);
        list.appendChild(errorBox);
        return;
      }
      if (!state.comments.length) {
        list.appendChild(make('div', 'ndc-empty', '还没有留言，来写第一条吧～'));
        return;
      }

      var byId = {};
      state.comments.forEach(function (comment) { byId[comment.id] = comment; });
      var childrenOf = new Map();
      var roots = [];
      state.comments.forEach(function (comment) {
        var parentId = null;
        if (comment.pid && byId[comment.pid] && comment.pid !== comment.id) parentId = comment.pid;
        else if (comment.rid && byId[comment.rid] && comment.rid !== comment.id) parentId = comment.rid;
        if (parentId) {
          if (!childrenOf.has(parentId)) childrenOf.set(parentId, []);
          childrenOf.get(parentId).push(comment);
        } else roots.push(comment);
      });
      var byTimeAsc = function (a, b) { return Number(a.time) - Number(b.time) || String(a.id).localeCompare(String(b.id)); };
      childrenOf.forEach(function (items) { items.sort(byTimeAsc); });
      roots.sort(function (a, b) {
        return (Number(b.sticky) > 0) - (Number(a.sticky) > 0) || Number(b.time) - Number(a.time);
      });
      // A just-posted local echo may temporarily be newer than a full server
      // page; keep the first page capped at the same thread count.
      if (roots.length > PAGE_SIZE) roots = roots.slice(0, PAGE_SIZE);
      var fragment = document.createDocumentFragment();
      roots.forEach(function (comment) { fragment.appendChild(renderComment(comment, childrenOf, 0)); });
      list.appendChild(fragment);
    }

    function refresh(page) {
      if (typeof page === 'number' && page !== state.page) {
        setReply(null);
        state.page = page;
      }
      state.loading = true;
      state.loadError = null;
      refreshButton.classList.add('ndc-spinning');
      render();
      var url = server + '/api/comments?path=' + encodeURIComponent(path) + '&page=' + encodeURIComponent(state.page) + '&pageSize=' + PAGE_SIZE + '&_=' + Date.now();
      fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' })
        .then(function (response) {
          return response.json().catch(function () { throw new Error('network'); }).then(function (json) {
            if (!response.ok || !json.ok) throw new Error(json.errmsg || 'network');
            return json;
          });
        })
        .then(function (json) {
          var serverComments = Array.isArray(json.data.comments) ? json.data.comments : [];
          var onServer = {};
          serverComments.forEach(function (item) { onServer[item.id] = true; });
          state.pending = state.pending.filter(function (item) { return !onServer[item.id]; });
          savePending(path, state.pending);
          state.page = Number(json.data.page) || 1;
          state.totalPages = Number(json.data.totalPages) || 0;
          state.threadCount = Number(json.data.threadCount) || 0;
          // New immutable Blobs are immediately readable by key, but prefix
          // listing may lag briefly. Keep already-accepted local echoes until
          // the server list catches up so a quick refresh never loses them.
          var pendingVisible = [];
          state.pending.forEach(function (item) {
            if (onServer[item.id]) return;
            if (!item.pid) {
              if (state.page === 1) pendingVisible.push(item);
            } else if (onServer[item.rid] || onServer[item.pid] || pendingVisible.some(function (parent) { return parent.id === item.pid || parent.id === item.rid; })) {
              pendingVisible.push(item);
            }
          });
          var pendingRoots = pendingVisible.filter(function (item) { return !item.pid; }).length;
          if (pendingRoots) {
            state.threadCount += pendingRoots;
            state.totalPages = Math.max(state.totalPages, Math.ceil(state.threadCount / PAGE_SIZE));
          }
          state.comments = serverComments.concat(pendingVisible);
          state.totalComments = (Number(json.data.count) || serverComments.length) + pendingVisible.length;
          state.loading = false;
          render();
        })
        .catch(function (error) {
          state.loading = false;
          state.loadError = messages[error.message] || '请稍后再试。';
          render();
        })
        .then(function () {
          window.setTimeout(function () { refreshButton.classList.remove('ndc-spinning'); }, 350);
        });
    }

    function submit(event) {
      event.preventDefault();
      if (state.submitting) return;
      showNotice('', '');
      var comment = textarea.value.replace(/\r\n?/g, '\n').trim();
      var nick = nickInput.value.trim();
      if (!nick) { showNotice(messages.nick_required, 'error'); nickInput.focus(); return; }
      if (!comment) { showNotice(messages.comment_required, 'error'); textarea.focus(); return; }
      if (visibleTextLength(comment) > MAX_COMMENT) { showNotice(messages.comment_too_long, 'error'); textarea.focus(); return; }

      var payload = {
        path: path,
        nick: nick,
        mail: mailInput.value.trim(),
        link: linkInput.value.trim(),
        comment: comment,
        pid: state.replyTo ? state.replyTo.id : '',
        website: websiteInput.value
      };
      state.submitting = true;
      submitButton.disabled = true;
      submitLabel.textContent = '发送中…';
      fetch(server + '/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (response) {
        return response.json().catch(function () { return null; }).then(function (json) {
          if (!response.ok || !json || !json.ok) {
            var code = json && json.errmsg;
            var failure = new Error(messages[code] ? code : 'http');
            failure.status = response.status;
            throw failure;
          }
          return json;
        });
      }).then(function (json) {
        var saved = json.data && json.data.comment;
        var previousPage = state.page;
        var isNewRoot = false;
        if (saved && saved.id) {
          isNewRoot = !saved.pid;
          state.comments = state.comments.filter(function (item) { return item.id !== saved.id; });
          state.comments.push(saved);
          state.pending = state.pending.filter(function (item) { return item.id !== saved.id; });
          state.pending.push(saved);
          savePending(path, state.pending);
          state.totalComments += 1;
          if (isNewRoot) {
            state.page = 1;
            state.threadCount += 1;
            state.totalPages = Math.max(1, Math.ceil(state.threadCount / PAGE_SIZE));
            if (previousPage !== 1) state.comments = [saved];
          }
        } else {
          // A honeypot acknowledgement has no comment. Refresh the real list.
          refresh();
        }
        saveIdentity({ nick: nick, mail: payload.mail, link: payload.link });
        textarea.value = '';
        updateCount();
        setReply(null);
        state.loadError = null;
        state.loading = false;
        render();
        showNotice('评论已发表，感谢你的留言！', 'ok');
        var target = saved && saved.id ? document.getElementById('comment-' + saved.id) : null;
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (isNewRoot) window.setTimeout(function () { refresh(1); }, 50);
      }).catch(function (error) {
        var reason = error && error.message;
        var fallback = reason === 'http' ? '发送失败（' + (error.status || '未知') + '），请稍后再试。' : messages.network;
        showNotice(messages[reason] || fallback, 'error');
      }).then(function () {
        state.submitting = false;
        submitButton.disabled = false;
        submitLabel.textContent = '发表评论';
      });
    }

    textarea.addEventListener('input', updateCount);
    textarea.addEventListener('paste', function (event) {
      var clipboard = event.clipboardData || window.clipboardData;
      if (!clipboard) return;
      var files = [];
      if (clipboard.items) {
        for (var i = 0; i < clipboard.items.length; i++) {
          var item = clipboard.items[i];
          if (item.kind === 'file' && /^image\//i.test(item.type || '')) {
            var file = item.getAsFile();
            if (file) files.push(file);
          }
        }
      }
      if (!files.length && clipboard.files) {
        for (var j = 0; j < clipboard.files.length; j++) {
          if (/^image\//i.test(clipboard.files[j].type || '')) files.push(clipboard.files[j]);
        }
      }
      if (!files.length) return;
      event.preventDefault();
      handleImages(files);
    });
    textarea.addEventListener('keydown', function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') submit(event);
    });
    form.addEventListener('submit', submit);
    uploadButton.addEventListener('click', function () { fileInput.click(); });
    fileInput.addEventListener('change', function () { handleImages(fileInput.files); });
    Object.keys(VALINE_EMOJI).forEach(function (name) {
      var item = make('button', 'ndc-emoji-item');
      item.type = 'button';
      item.title = ':' + name + ':';
      item.setAttribute('aria-label', '插入表情 :' + name + ':');
      var image = document.createElement('img');
      image.src = VALINE_EMOJI_BASE + VALINE_EMOJI[name];
      image.referrerPolicy = 'no-referrer';
      image.alt = ':' + name + ':';
      image.loading = 'lazy';
      image.width = 26;
      image.height = 26;
      image.draggable = false;
      item.appendChild(image);
      item.addEventListener('click', function () { insertEmoji(name); });
      emojiPanel.appendChild(item);
    });
    emojiToggle.addEventListener('click', function () {
      var open = emojiPanel.hidden;
      emojiPanel.hidden = !open;
      emojiToggle.setAttribute('aria-expanded', String(open));
      emojiToggle.classList.toggle('ndc-emoji-toggle--active', open);
    });
    cancelReplyButton.addEventListener('click', function () { setReply(null); textarea.focus(); });
    refreshButton.addEventListener('click', refresh);
    prevPageButton.addEventListener('click', function () {
      if (state.loading || state.page <= 1) return;
      setReply(null);
      state.page -= 1;
      refresh();
      root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    nextPageButton.addEventListener('click', function () {
      if (state.loading || state.page >= state.totalPages) return;
      setReply(null);
      state.page += 1;
      refresh();
      root.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    updateCount();
    render();
    refresh();
  }

  function boot() {
    document.querySelectorAll('[data-nd-comments]').forEach(init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
