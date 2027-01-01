const $ = id => document.getElementById(id);
    const say = (fr, en) => session.lang === "en" ? en : fr;
    const norm = s => s.trim().toLowerCase();
    const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, "0")).join("");

    const BRAND_SVG = `<svg version="1.1" id="Capa_1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 58 58" xml:space="preserve" fill="#000000"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><rect x="14" y="20" style="fill:#7383BF;" width="44" height="32"></rect><polygon style="fill:#3B4256;" points="7,13 7,38 0,38 0,6 44,6 44,13 "></polygon><polygon style="fill:#556080;" points="14,20 14,45 7,45 7,13 51,13 51,20 "></polygon></g></svg>`;

    function mountBrandLogos() {
      document.querySelectorAll("[data-brand-logo]").forEach(el => { el.innerHTML = BRAND_SVG; });
    }

    const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".txt", ".jpg", ".jpeg", ".png", ".webp"];

    function isAllowedFile(file) {
      if (!file) return true;
      const name = (file.name || "").toLowerCase();
      const type = (file.type || "").toLowerCase();
      if (type.startsWith("audio/") || type.startsWith("video/")) return false;
      if (type === "image/jpeg" || type === "image/jpg" || type === "image/png" || type === "image/webp") return true;
      return ALLOWED_EXTENSIONS.some(ext => name.endsWith(ext));
    }

    let stagedImages = [];

    function validateSelectedFile(input) {
      const err = $("addFileErr");
      err.textContent = "";
      stagedImages = [];
      const file = input.files[0];
      if (!file) {
        $("docFileNameDisplay").textContent = "—";
        renderStagedImagesPreview();
        return;
      }
      if (!isAllowedFile(file)) {
        input.value = "";
        $("docFileNameDisplay").textContent = "—";
        renderStagedImagesPreview();
        err.textContent = I18N[session.lang].invalidFileType;
        showToast(I18N[session.lang].invalidFileType);
        return;
      }
      $("docFileNameDisplay").textContent = file.name;
      const nowLabel = formatAutoDateTime(new Date().toISOString());
      const chipHtml = `<div class="upload-meta-chip"><strong title="${esc(file.name)}">${esc(file.name)}</strong><span class="tabular" style="flex-shrink:0;">· ${esc(nowLabel)}</span></div>`;
      if (file.type.startsWith("image/") || /\.(jpe?g|png|webp)$/i.test(file.name || "")) {
        const reader = new FileReader();
        reader.onload = () => {
          stagedImages = [{ name: file.name || "image.jpg", size: file.size || 0, type: file.type || "image/jpeg", data: reader.result }];
          const grid = $("docImagesPreview");
          if (grid) grid.innerHTML = chipHtml + `<img class="image-preview-thumb" src="${reader.result}" alt="${esc(file.name)}" />`;
        };
        reader.readAsDataURL(file);
      } else {
        const grid = $("docImagesPreview");
        if (grid) grid.innerHTML = chipHtml;
      }
    }

    function handleUnlimitedImages(input) {
      const files = Array.from(input.files || []);
      if (!files.length) return;
      $("addFileErr").textContent = "";
      files.forEach(file => {
        const reader = new FileReader();
        reader.onload = () => {
          stagedImages.push({ name: file.name || "image", size: file.size || 0, type: file.type || "image/*", data: reader.result });
          renderStagedImagesPreview();
        };
        reader.readAsDataURL(file);
      });
    }

    function renderStagedImagesPreview() {
      const grid = $("docImagesPreview");
      if (!grid) return;
      if (!stagedImages.length) { grid.innerHTML = ""; return; }
      grid.innerHTML = stagedImages.map(img => `<img class="image-preview-thumb" src="${img.data}" alt="${esc(img.name)}" />`).join("");
    }

    const SEC_QUESTIONS = {
      fr: {
        q1: "Quel était votre surnom durant l'enfance ?",
        q2: "En quelle année avez-vous obtenu le baccalauréat ?",
        q3: "Quel est le deuxième prénom de votre grand-mère maternelle ?",
        q4: "Dans quelle rue se trouvait votre toute première école primaire ?",
        q5: "Quel était le modèle exact de votre tout premier téléphone ?",
        q6: "Quel est le nom de votre professeur le plus marquant au lycée ?"
      },
      en: {
        q1: "What was your childhood nickname?",
        q2: "In what year did you earn your high school diploma?",
        q3: "What is your maternal grandmother's middle name?",
        q4: "On which street was your very first primary school?",
        q5: "What was the exact model of your very first phone?",
        q6: "What is the name of your most memorable high school teacher?"
      }
    };

    const DOC_SCHEMAS = {
      passport: {
        fr: { nums: [{ key: "longNumber", label: "Numéro long" }, { key: "shortNumber", label: "Numéro court" }], texts: [{ key: "authority", label: "Autorité" }] },
        en: { nums: [{ key: "longNumber", label: "Long number" }, { key: "shortNumber", label: "Short number" }], texts: [{ key: "authority", label: "Authority" }] }
      },
      id_card: {
        fr: { nums: [{ key: "longNumber", label: "Numéro long" }, { key: "shortNumber", label: "Numéro court" }], texts: [{ key: "authority", label: "Daïra" }] },
        en: { nums: [{ key: "longNumber", label: "Long number" }, { key: "shortNumber", label: "Short number" }], texts: [{ key: "authority", label: "District" }] }
      },
      birth_cert: {
        fr: { nums: [{ key: "registryNumber", label: "N° d'acte" }, { key: "year", label: "Année" }], texts: [{ key: "municipality", label: "Commune" }] },
        en: { nums: [{ key: "registryNumber", label: "Act number" }, { key: "year", label: "Year" }], texts: [{ key: "municipality", label: "Municipality" }] }
      },
      bank_card: {
        fr: { nums: [{ key: "cardNumber", label: "CCP / RIP / Carte" }], texts: [{ key: "bankName", label: "Banque" }, { key: "holder", label: "Titulaire" }] },
        en: { nums: [{ key: "cardNumber", label: "CCP / RIP / Card" }], texts: [{ key: "bankName", label: "Bank" }, { key: "holder", label: "Holder" }] }
      },
      other: {
        fr: { nums: [{ key: "reference", label: "Référence" }], texts: [{ key: "notes", label: "Notes" }] },
        en: { nums: [{ key: "reference", label: "Reference" }], texts: [{ key: "notes", label: "Notes" }] }
      }
    };

    const FOLDER_LABELS = {
      all: { fr: "Tous", en: "All" },
      passport: { fr: "Passeports", en: "Passports" },
      id_card: { fr: "Cartes ID", en: "ID Cards" },
      birth_cert: { fr: "Actes", en: "Certificates" },
      bank_card: { fr: "Cartes bancaires", en: "Bank Cards" },
      other: { fr: "Autres", en: "Other" }
    };

    const I18N = {
      fr: {
        splashWelcome: "Bienvenue dans Folio, votre bibliothèque sécurisée pour conserver et organiser vos documents personnels en toute confidentialité.",
        splashStartBtn: "Commencer maintenant",
        authHeroTitle: "Créer un compte",
        authHeroSub: "Renseignez vos informations pour configurer votre coffre-fort local en toute sécurité.",
        signInTitle: "Se connecter à Folio",
        signInSub: "Entrez votre mot de passe pour déverrouiller votre coffre-fort local.",
        authWelcome: "Veuillez remplir vos informations avec le plus grand soin, en particulier la réponse à la question de sécurité : en cas de perte de votre mot de passe, ce sera le seul moyen de récupérer l’accès à votre compte.",
        navHome: "Accueil", navLibrary: "Bibliothèque", navCards: "Cartes", navTrash: "Corbeille", navAbout: "À propos", navSettings: "Compte", navLanguage: "Langue", appLangTitle: "Langue de l’application", appLangSub: "Sélectionnez la langue par défaut de l’application",
        lockBtn: "Verrouiller", searchPh: "Rechercher documents, numéros, fichiers",
        pinnedTitle: "Épinglés", todayTitle: "Aujourd’hui", archiveTitle: "Archives",
        emptyTitle: "Aucun document enregistré", emptyCta: "Ajouter un document",
        noFile: "Aucun fichier joint", copyBtn: "Copier", copied: "Copié",
        addDoc: "Ajouter un document", docNameLbl: "Document / Type", countryLbl: "Pays",
        docTitle: "Titre", docExpiryOpt: "Expiration (optionnel)",
        docFilesLabel: "Fichier (PDF, Word, Excel, PowerPoint, Text, JPEG)",
        chooseFileBtn: "Choisir un fichier",
        docImagesLabel: "Images (sans restriction)",
        chooseImagesBtn: "Importer des images",
        imagesSuffix: "images",
        invalidFileType: "Format non autorisé. Uniquement : PDF, Word, Excel, PowerPoint, Text, JPEG.",
        cancelBtn: "Annuler", saveBtn: "Enregistrer",
        downloadBtn: "Télécharger", shareBtn: "Partager", deleteBtn: "Supprimer",
        changePhoto: "Changer photo", textFieldsGroup: "Identité", numFieldsGroup: "Numéros & Dates",
        valid: "Valide", soon: "Bientôt", expired: "Expiré", noExpiry: "Sans expiration",
        aboutTitle: "À propos de Folio",
        aboutDesc: "Folio réunit numérisation, importation, archivage et organisation pour garder vos dossiers administratifs, pièces académiques et documents essentiels à portée de main. Son scanner intégré convertit vos feuilles en PDF A4 nets, tout en permettant l’importation directe depuis l’appareil aux formats PDF, Word, Excel, PowerPoint, Text et JPEG.",
        howTitle: "Comment ça fonctionne",
        howDesc: "Conçue dans une démarche strictement locale et sans but lucratif, l’application fonctionne hors ligne, sans cloud : capture, génération PDF A4 et importation s’exécutent sur l’appareil. Chaque document est ensuite chiffré dans le coffre-fort local pour garantir confidentialité et accès immédiat.",
        aboutDevHtml: 'Développé par <a class="dev-link-dark" href="https://www.whoismostafa.eu.org" target="_blank" rel="noopener noreferrer">Douina Mostafa</a>. Pour toute demande de collaboration, question technique ou signalement de bug, contactez : <a class="about-mail-link" href="mailto:whoismostafa@gmail.com">whoismostafa@gmail.com</a>.',
        lblLockPass: "Mot de passe", unlockBtn: "Déverrouiller", forgotSecLink: "Mot de passe oublié ?",
        wrongPass: "Mot de passe incorrect.",
        secWrongPass: "Nouveau mot de passe invalide ou non concordant.", changePassTitle: "Changer le mot de passe",
        currentPassLbl: "Mot de passe actuel", newPassLbl: "Nouveau mot de passe", confirmNewPassLbl: "Confirmer",
        currPassWrong: "Mot de passe actuel incorrect.", passMismatch: "Les mots de passe ne correspondent pas.",
        passUpdated: "Enregistré.", secTitle: "Récupération", secVerify: "Vérifier",
        secWrong: "Réponse incorrecte.", secVerified: "Réponse validée.",
        regRequired: "Veuillez remplir les champs obligatoires et la réponse secrète.",
        lblFirst: "Prénom", lblLast: "Nom", lblBirthDate: "Naissance", lblBirthPlace: "Pays",
        lblPhone: "Téléphone", lblEmail: "Email", lblUser: "Utilisateur", secQuestionLbl: "Question de sécurité", secAnswerLbl: "Réponse secrète",
        storageUsedLbl: "stockage utilisé",
        freeSuffix: "libre",
        editAccountTitle: "Modifier le compte",
        editAccountSub: "Mettre à jour vos informations, mot de passe et sécurité",
        deletePageTitle: "Suppression définitive du compte",
        deletePageIntro: "Cette opération efface immédiatement votre coffre-fort local (IndexedDB) et toutes les clés de chiffrement associées. Aucune copie n’est conservée sur un serveur externe.",
        deleteImpactTitle: "Ce qui sera supprimé :",
        deleteImpact1: "Votre profil local, mot de passe et question de sécurité",
        deleteImpact2: "Tous les documents, fichiers joints et images enregistrés dans Folio",
        deleteImpact3: "Les clés de chiffrement AES-GCM stockées sur cet appareil",
        deleteTypePrompt: "Saisissez Supprimer pour confirmer",
        deleteKeyword: "Supprimer",
        deleteAccountTitle: "Supprimer le compte",
        deleteAccountDesc: "Fermez votre compte et effacez vos données enregistrées sur cet appareil.",
        deleteAccountBtn: "Supprimer le compte",
        deleteAccountConfirmTitle: "Confirmer la suppression ?",
        deleteAccountConfirm: "Tous vos documents et paramètres Folio seront effacés définitivement et ne pourront pas être récupérés.",
        deleteAccountConfirmProceed: "Supprimer définitivement",
        farewellTitle: "Au revoir, Folio",
        farewellMsg: "Je suis profondément attristé par votre départ de Folio. Si un jour vous souhaitez revenir, je serai ravi de vous accueillir à nouveau.",
        farewellCta: "Continuer",
        filesCountSuffix: "fichiers",
        appUsedPrefix: "sur",
        scannerTitle: "Scanner un document (PDF)",
        scannerNoCam: "Caméra indisponible ou permission refusée.",
        scannerPickPhoto: "Choisir une photo",
        scannerImportBtn: "Importer",
        scannerFlipBtn: "Caméra",
        scannerCropHint: "Déplacez les 4 coins pour ajuster les bords du document.",
        scannerRetake: "Reprendre",
        scannerApplyCrop: "Recadrer & Améliorer",
        scannerFilterDoc: "Document Scan HD",
        scannerFilterColor: "Couleur Améliorée",
        scannerFilterOrig: "Original A4",
        scannerStrengthLbl: "Suppression des ombres & netteté",
        scannerPdfNameLbl: "Nom du fichier PDF (A4)",
        scannerSavePdf: "Enregistrer PDF (A4)",
        scannerSavedToast: "PDF A4 numérisé et enregistré.",
        trashPageTitle: "Liste des fichiers supprimés",
        trashPageDesc: "Cette page est dédiée à la restauration de vos fichiers supprimés. Lors d’un appui long sur le fichier à supprimer ou à restaurer, si un fichier a été supprimé par erreur ou selon votre choix, vous pouvez le restaurer à son emplacement d’origine ou le supprimer définitivement.",
        trashEmptyTitle: "La corbeille est vide",
        trashEmptySub: "Les fichiers supprimés apparaîtront ici pour être restaurés ou supprimés définitivement.",
        restoreBtn: "Restaurer",
        deleteForeverBtn: "Supprimer définitivement",
        emptyTrashBtn: "Vider la corbeille",
        movedToTrashToast: "Déplacé vers la corbeille.",
        restoredToast: "Fichier restauré à son emplacement d’origine.",
        deletedForeverToast: "Fichier supprimé définitivement.",
        trashEmptiedToast: "Corbeille vidée.",
        selectModeHint: "Appui long pour sélectionner",
        selectedSuffix: "sélectionné(s)",
        selectAllBtn: "Tout sélectionner",
        deselectAllBtn: "Tout désélectionner",
        restoreAllBtn: "Tout restaurer",
        deleteAllBtn: "Tout supprimer",
        deleteTrashSingleTitle: "Supprimer définitivement ?",
        deleteTrashSingleMsg: "Ce fichier sera effacé définitivement de la corbeille et ne pourra pas être récupéré.",
        deleteTrashSelectedTitle: "Supprimer la sélection ?",
        deleteTrashSelectedMsg: "Les fichiers sélectionnés seront effacés définitivement et ne pourront pas être récupérés.",
        deleteTrashAllTitle: "Vider la corbeille ?",
        deleteTrashAllMsg: "Tous les fichiers de la corbeille seront effacés définitivement et ne pourront pas être récupérés."
      },
      en: {
        splashWelcome: "Welcome to Folio, your secure library to store and organize your personal documents in complete privacy.",
        splashStartBtn: "Get Started",
        authHeroTitle: "Create Account",
        authHeroSub: "Enter your details to securely set up your local vault.",
        signInTitle: "Sign in to Folio",
        signInSub: "Enter your password to unlock your local vault.",
        authWelcome: "Please fill in your information carefully, especially the security question answer: if you ever lose your password, this will be the only way to recover access to your account.",
        navHome: "Home", navLibrary: "Library", navCards: "Cards", navTrash: "Trash", navAbout: "About", navSettings: "Account", navLanguage: "Language", appLangTitle: "App language", appLangSub: "Select your default app language",
        lockBtn: "Lock", searchPh: "Search documents, numbers and files",
        pinnedTitle: "Pinned", todayTitle: "Today", archiveTitle: "Archive",
        emptyTitle: "No documents stored", emptyCta: "Add a document",
        noFile: "No file attached", copyBtn: "Copy", copied: "Copied",
        addDoc: "Add document", docNameLbl: "Document / Type", countryLbl: "Country",
        docTitle: "Title", docExpiryOpt: "Expiry (optional)",
        docFilesLabel: "File (PDF, Word, Excel, PowerPoint, Text, JPEG)",
        chooseFileBtn: "Choose a file",
        docImagesLabel: "Images (unrestricted)",
        chooseImagesBtn: "Import images",
        imagesSuffix: "images",
        invalidFileType: "Unsupported file format. Only PDF, Word, Excel, PowerPoint, Text, and JPEG are allowed.",
        cancelBtn: "Cancel", saveBtn: "Save",
        downloadBtn: "Download", shareBtn: "Share", deleteBtn: "Delete",
        changePhoto: "Change photo", textFieldsGroup: "Identity", numFieldsGroup: "Numbers & Dates",
        valid: "Valid", soon: "Soon", expired: "Expired", noExpiry: "No expiry",
        aboutTitle: "About Folio",
        aboutDesc: "Folio combines scanning, importing, archiving, and organization to keep administrative files, academic records, and essential documents within reach. Its built-in scanner turns paper pages into crisp A4 PDFs, while direct device imports support PDF, Word, Excel, PowerPoint, Text, and JPEG.",
        howTitle: "How it works",
        howDesc: "Built on a strictly local, non-profit model, the app runs completely offline with no cloud storage: capture, A4 PDF generation, and imports all happen on your device. Every document is encrypted inside your local vault for full privacy and instant access.",
        aboutDevHtml: 'Developed by <a class="dev-link-dark" href="https://www.whoismostafa.eu.org" target="_blank" rel="noopener noreferrer">Douina Mostafa</a>. For collaboration inquiries, technical questions, or bug reports, contact: <a class="about-mail-link" href="mailto:whoismostafa@gmail.com">whoismostafa@gmail.com</a>.',
        lblLockPass: "Password", unlockBtn: "Unlock", forgotSecLink: "Forgot password?",
        wrongPass: "Incorrect password.",
        secWrongPass: "Invalid or mismatched new password.", changePassTitle: "Change password",
        currentPassLbl: "Current password", newPassLbl: "New password", confirmNewPassLbl: "Confirm",
        currPassWrong: "Current password is incorrect.", passMismatch: "Passwords do not match.",
        passUpdated: "Saved.", secTitle: "Recovery", secVerify: "Verify",
        secWrong: "Incorrect answer.", secVerified: "Verified.",
        regRequired: "Please complete required fields and security answer.",
        lblFirst: "First name", lblLast: "Last name", lblBirthDate: "Birth date", lblBirthPlace: "Country",
        lblPhone: "Phone", lblEmail: "Email", lblUser: "Username", secQuestionLbl: "Security question", secAnswerLbl: "Secret answer",
        storageUsedLbl: "storage used",
        freeSuffix: "free",
        editAccountTitle: "Edit account",
        editAccountSub: "Update your profile, password, and security settings",
        deletePageTitle: "Permanent account deletion",
        deletePageIntro: "This immediately erases your local vault (IndexedDB) and all associated encryption keys. No copy is retained on any external server.",
        deleteImpactTitle: "What will be deleted:",
        deleteImpact1: "Your local profile, password, and security question",
        deleteImpact2: "All documents, attached files, and images saved in Folio",
        deleteImpact3: "The AES-GCM encryption keys stored on this device",
        deleteTypePrompt: "Type Delete to confirm",
        deleteKeyword: "Delete",
        deleteAccountTitle: "Delete account",
        deleteAccountDesc: "Close your account and erase your data saved on this device.",
        deleteAccountBtn: "Delete account",
        deleteAccountConfirmTitle: "Confirm deletion?",
        deleteAccountConfirm: "All your Folio documents and settings will be permanently erased and cannot be recovered.",
        deleteAccountConfirmProceed: "Delete permanently",
        farewellTitle: "Farewell, Folio",
        farewellMsg: "I am deeply saddened to see you leave Folio. Should you ever wish to return, I would be delighted to welcome you back.",
        farewellCta: "Continue",
        filesCountSuffix: "files",
        appUsedPrefix: "of",
        scannerTitle: "Scan Document (PDF)",
        scannerNoCam: "Camera unavailable or permission denied.",
        scannerPickPhoto: "Choose a photo",
        scannerImportBtn: "Import",
        scannerFlipBtn: "Camera",
        scannerCropHint: "Drag the 4 corners to align the document edges.",
        scannerRetake: "Retake",
        scannerApplyCrop: "Crop & Enhance",
        scannerFilterDoc: "Document Scan HD",
        scannerFilterColor: "Color Enhanced",
        scannerFilterOrig: "Original A4",
        scannerStrengthLbl: "Shadow removal & text clarity",
        scannerPdfNameLbl: "PDF file name (A4)",
        scannerSavePdf: "Save PDF (A4)",
        scannerSavedToast: "A4 PDF scanned and saved.",
        trashPageTitle: "Deleted files list",
        trashPageDesc: "This page is dedicated to restoring your deleted files. Upon a long press on the file to delete or restore, if a file was deleted by mistake or by choice, you can restore it to its original place or delete it permanently.",
        trashEmptyTitle: "Trash is empty",
        trashEmptySub: "Deleted files will appear here so you can restore them or delete them permanently.",
        restoreBtn: "Restore",
        deleteForeverBtn: "Delete permanently",
        emptyTrashBtn: "Empty trash",
        movedToTrashToast: "Moved to trash.",
        restoredToast: "File restored to its original place.",
        deletedForeverToast: "File deleted permanently.",
        trashEmptiedToast: "Trash emptied.",
        selectModeHint: "Long-press to select",
        selectedSuffix: "selected",
        selectAllBtn: "Select all",
        deselectAllBtn: "Deselect all",
        restoreAllBtn: "Restore all",
        deleteAllBtn: "Delete all",
        deleteTrashSingleTitle: "Delete permanently?",
        deleteTrashSingleMsg: "This file will be permanently erased from the trash and cannot be recovered.",
        deleteTrashSelectedTitle: "Delete selected files?",
        deleteTrashSelectedMsg: "Selected files will be permanently erased and cannot be recovered.",
        deleteTrashAllTitle: "Empty trash?",
        deleteTrashAllMsg: "All files in the trash will be permanently erased and cannot be recovered."
      }
    };

    const DB_NAME = "docvault_risha_v1";
    const STORE_NAME = "vault_store";
    let dbInstance = null;
    let regAvatarData = "";
    let draftAvatarData = null;
    let metaRecord = null;
    let saving = false;
    let session = { lang: "fr", user: null, password: null, key: null, docs: [], trash: [], activeDocId: null, currentTab: "vault", folder: "all" };

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".topbar-left")) closeMenus();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      const target = e.target;
      if (!target || !target.matches("input.input, input.line-input, select.select, select.line-select")) return;
      if (target.type === "password" && target.id === "lockPassword") return;
      if (target.type === "file" || target.id === "searchInput") return;

      const container = target.closest("form, .modal, .auth-card, #tabSettings") || document;
      const fields = Array.from(
        container.querySelectorAll("input:not([disabled]):not([type='hidden']):not([type='file']), select:not([disabled])")
      ).filter(el => el.offsetParent !== null);

      const idx = fields.indexOf(target);
      if (idx > -1 && idx < fields.length - 1) {
        e.preventDefault();
        fields[idx + 1].focus();
      }
    });

    function pushNavState(stateObj) { try { history.pushState(stateObj, "", ""); } catch {} }

    window.addEventListener("popstate", (e) => {
      const openModal = document.querySelector(".modal-backdrop.open");
      if (openModal) { openModal.classList.remove("open"); return; }
      if (document.querySelector(".pop-menu.open")) { closeMenus(); return; }
      const targetTab = e.state?.tab || "vault";
      if (session.user) switchTab(targetTab, true);
    });

    function navigateTo(tab) {
      if (tab === session.currentTab) return;
      if (tab === "settings") { openSettingsTab(); return; }
      if (tab === "accountMenu") { openAccountMenu(); return; }
      if (tab === "deleteAccount") { openDeleteAccountTab(); return; }
      switchTab(tab, false);
    }

    function openDB() {
      return new Promise((resolve, reject) => {
        if (dbInstance) return resolve(dbInstance);
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME, { keyPath: "id" });
        };
        req.onsuccess = () => { dbInstance = req.result; resolve(dbInstance); };
        req.onerror = () => reject(req.error);
      });
    }

    async function dbGet(id) {
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const req = tx.objectStore(STORE_NAME).get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    }

    async function putAll(...records) {
      const db = await openDB();
      await new Promise((ok, fail) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        records.forEach(r => tx.objectStore(STORE_NAME).put(r));
        tx.oncomplete = ok; tx.onabort = tx.onerror = () => fail(tx.error);
      });
    }

    async function sha256Hex(text) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text.trim().toLowerCase()));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    }

    async function deriveKey(secret, salt) {
      const baseKey = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), "PBKDF2", false, ["deriveKey"]);
      return crypto.subtle.deriveKey(
        { name: "PBKDF2", salt, iterations: 120000, hash: "SHA-256" },
        baseKey,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
      );
    }

    async function encryptPayload(obj, secret) {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await deriveKey(secret, salt);
      const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(obj)));
      return { salt: Array.from(salt), iv: Array.from(iv), data: Array.from(new Uint8Array(cipher)) };
    }

    async function decryptPayload(pkg, secret) {
      const key = await deriveKey(secret, new Uint8Array(pkg.salt));
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: new Uint8Array(pkg.iv) }, key, new Uint8Array(pkg.data));
      return JSON.parse(new TextDecoder().decode(plain));
    }

    const vaultRecord = async () => ({
      id: "primary_vault",
      ...await encryptPayload({
        profile: session.user,
        docs: session.docs, trash: session.trash || [],
        secQuestion: metaRecord.secQuestion,
        answerHash: metaRecord.answerHash
      }, session.key)
    });

    async function persistVault() {
      if (session.user && session.key) await putAll(await vaultRecord());
      await updateDeviceStorageMeter();
    }

    async function updateDeviceStorageMeter() {
      const d = I18N[session.lang];
      const filesCount = session.docs.filter(x => x.fileName || x.fileData || (x.images && x.images.length)).length;

      let realFilesBytes = 0;
      for (const doc of session.docs) {
        if (typeof doc.fileSize === "number" && doc.fileSize > 0) realFilesBytes += doc.fileSize;
        if (Array.isArray(doc.images)) {
          for (const img of doc.images) {
            if (typeof img.size === "number" && img.size > 0) realFilesBytes += img.size;
          }
        }
      }

      let quota = 0, browserUsage = 0;
      if (navigator.storage && typeof navigator.storage.estimate === "function") {
        try {
          const est = await navigator.storage.estimate();
          quota = Number(est.quota) || 0;
          browserUsage = Number(est.usage) || 0;
        } catch {}
      }

      const exactUsedBytes = realFilesBytes > 0 ? realFilesBytes : browserUsage;
      const usedFormatted = formatSizeExact(exactUsedBytes);

      let metaLeft = "", usedPct = 0;
      if (quota > 0) {
        const remainingBytes = Math.max(0, quota - exactUsedBytes);
        metaLeft = `${formatSizeExact(remainingBytes)} ${d.freeSuffix}`;
        usedPct = Math.min(100, (exactUsedBytes / quota) * 100);
      } else {
        metaLeft = `${filesCount} ${d.filesCountSuffix}`;
        usedPct = exactUsedBytes > 0 ? 12 : 0;
      }

      const filesText = `${filesCount} ${d.filesCountSuffix}`;
      const barClass = usedPct >= 90 ? "danger" : usedPct >= 75 ? "warn" : "";

      ["side", "bot"].forEach(prefix => {
        const valEl = $(`${prefix}StorageUsed`), barEl = $(`${prefix}StorageBar`), freeEl = $(`${prefix}StorageFree`), docsEl = $(`${prefix}StorageDocs`);
        if (valEl) valEl.textContent = usedFormatted;
        if (barEl) { barEl.style.width = exactUsedBytes > 0 ? `${Math.max(3, usedPct)}%` : "0%"; barEl.className = `storage-bar-fill ${barClass}`.trim(); }
        if (freeEl) freeEl.textContent = metaLeft;
        if (docsEl) docsEl.textContent = filesText;
      });
    }

    function formatSizeExact(bytes) {
      if (!bytes || bytes <= 0) return "0 B";
      const KB = 1024, MB = KB * 1024, GB = MB * 1024;
      if (bytes < KB) return `${bytes} B`;
      if (bytes < MB) return `${(bytes / KB).toFixed(1)} KB`;
      if (bytes < GB) return `${(bytes / MB).toFixed(2)} MB`;
      return `${(bytes / GB).toFixed(2)} GB`;
    }

    const MOON_PATH = `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`;
    const SUN_PATH = `<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2M12 19.5v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2.5 12h2M19.5 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>`;

    let currentTheme = "dark";
    try { currentTheme = localStorage.dvTheme || "dark"; } catch {}

    function applyThemeIcon() {
      const svg = $("themeIconSvg");
      if (svg) svg.innerHTML = currentTheme === "light" ? SUN_PATH : MOON_PATH;
    }

    function applyTheme(theme) {
      currentTheme = theme === "light" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", currentTheme);
      document.documentElement.style.colorScheme = currentTheme;
      if (document.body) {
        document.body.setAttribute("data-theme", currentTheme);
      }
      const metaTheme = $("metaThemeColor");
      if (metaTheme) metaTheme.setAttribute("content", currentTheme === "light" ? "#fbfbfa" : "#0b0b0b");
      try { localStorage.setItem("dvTheme", currentTheme); } catch {}
      applyThemeIcon();
    }

    applyTheme(currentTheme);

    function toggleThemeAnimated() {
      const btn = $("themeToggleBtn");
      const nextTheme = currentTheme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      if (btn) {
        btn.classList.remove("theme-spin");
        setTimeout(() => btn.classList.add("theme-spin"), 10);
      }
    }

    function toggleLangOptions(e) {
      if (e) e.stopPropagation();
      const list = $("langOptionsList");
      const chev = $("langChevron");
      if (!list) return;
      const open = list.classList.toggle("open");
      if (chev) chev.style.transform = open ? "rotate(90deg)" : "rotate(0deg)";
    }

    function selectAppLang(lang) {
      setLang(lang);
      const list = $("langOptionsList");
      const chev = $("langChevron");
      if (list) list.classList.remove("open");
      if (chev) chev.style.transform = "rotate(0deg)";
    }

    function toggleLangCircle() {
      const btn = document.getElementById("langCircleBtn"), next = session.lang === "fr" ? "en" : "fr";
      setLang(next);
      if (btn) { btn.classList.remove("lang-pop"); void btn.offsetWidth; btn.classList.add("lang-pop"); }
    }

    function previewAvatar(input) {
      const file = input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        regAvatarData = reader.result;
        $("regAvatarPreview").innerHTML = `<img src="${reader.result}" alt="" /><input id="regAvatarInput" type="file" accept="image/*" style="display:none;" onchange="previewAvatar(this)" />`;
      };
      reader.readAsDataURL(file);
    }

    function toggleRegPass(id, btn) {
      const inp = $(id);
      if (!inp) return;
      const show = inp.type === "password";
      inp.type = show ? "text" : "password";
      if (btn) {
        btn.classList.toggle("active", show);
        btn.style.color = show ? "#ffffff" : "var(--muted)";
      }
    }

    function clearSetupFieldErrors() {
      const ids = ["regFirstName","regLastName","regBirthDate","regPassword","regPasswordConfirm","regSecQuestion","regSecAnswer"];
      ids.forEach(id => {
        const el = $(id);
        if (!el) return;
        el.classList.remove("field-error", "mac-shake");
        const wrap = el.closest(".pass-wrap");
        if (wrap) wrap.classList.remove("field-error", "mac-shake");
        const parent = el.closest(".line-field");
        if (parent) {
          const hint = parent.querySelector(".field-error-text");
          if (hint) hint.remove();
        }
      });
    }

    function markSetupFieldError(id, message) {
      const el = $(id);
      if (!el) return;
      el.classList.add("field-error");
      const wrap = el.closest(".pass-wrap");
      if (wrap) wrap.classList.add("field-error");
      const targetShake = wrap || el;
      targetShake.classList.remove("mac-shake");
      void targetShake.offsetWidth;
      targetShake.classList.add("mac-shake");
      const parent = el.closest(".line-field");
      if (parent && message) {
        let hint = parent.querySelector(".field-error-text");
        if (!hint) {
          hint = document.createElement("div");
          hint.className = "field-error-text";
          parent.appendChild(hint);
        }
        hint.textContent = message;
      }
    }

    (function bindSetupLiveClear() {
      const ids = ["regFirstName","regLastName","regBirthDate","regPassword","regPasswordConfirm","regSecQuestion","regSecAnswer"];
      ids.forEach(id => {
        const el = $(id);
        if (!el) return;
        const handler = () => {
          el.classList.remove("field-error");
          const wrap = el.closest(".pass-wrap");
          if (wrap) wrap.classList.remove("field-error");
          const parent = el.closest(".line-field");
          if (parent) {
            const hint = parent.querySelector(".field-error-text");
            if (hint) hint.remove();
          }
          if ($("regErr")) $("regErr").textContent = "";
        };
        el.addEventListener("input", handler);
        el.addEventListener("change", handler);
      });
    })();

    async function createVaultAccount() {
      const v = id => $(id).value.trim(), d = I18N[session.lang], pass = $("regPassword").value, confirmPass = $("regPasswordConfirm").value;
      $("regErr").textContent = "";
      clearSetupFieldErrors();
      const profile = {
        avatar: regAvatarData, firstName: v("regFirstName"), lastName: v("regLastName"),
        birthDate: v("regBirthDate"), 
      };
      const answer = v("regSecAnswer");
      const requiredChecks = [
        ["regFirstName", profile.firstName],
        ["regLastName", profile.lastName],
        ["regPassword", pass],
        ["regPasswordConfirm", confirmPass],
        ["regSecAnswer", answer]
      ];
      let hasMissing = false;
      for (const [id, val] of requiredChecks) {
        if (!val) {
          markSetupFieldError(id, say("Champ obligatoire", "Required"));
          hasMissing = true;
        }
      }
      if (hasMissing) {
        $("regErr").textContent = d.regRequired;
        const firstBad = document.querySelector("#setupView .field-error");
        if (firstBad) firstBad.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      if (pass !== confirmPass) {
        markSetupFieldError("regPassword", d.passMismatch);
        markSetupFieldError("regPasswordConfirm", d.passMismatch);
        $("regErr").textContent = d.passMismatch;
        $("regPasswordConfirm").focus();
        return;
      }

      Object.assign(session, { user: profile, password: pass, key: newKey(), docs: [], trash: [] });
      metaRecord = {
        id: "vault_meta", secQuestion: $("regSecQuestion").value,
        answerHash: await sha256Hex(answer),
        byPass: await encryptPayload(session.key, pass),
        byAns: await encryptPayload(session.key, norm(answer))
      };
      await putAll(await vaultRecord(), metaRecord);
      enterApp();
    }

    function triggerInputErrorShake(inputEl, shakeContainerEl) {
      if (inputEl) {
        inputEl.value = "";
        inputEl.classList.remove("mac-shake");
        void inputEl.offsetWidth;
        inputEl.classList.add("mac-shake");
        setTimeout(() => {
          inputEl.classList.remove("mac-shake");
          inputEl.focus();
        }, 500);
      }
      if (shakeContainerEl && shakeContainerEl !== inputEl) {
        shakeContainerEl.classList.remove("mac-shake");
        void shakeContainerEl.offsetWidth;
        shakeContainerEl.classList.add("mac-shake");
        setTimeout(() => shakeContainerEl.classList.remove("mac-shake"), 500);
      }
    }

    async function unlockVault() {
      const inputEl = $("lockPassword");
      const pass = inputEl.value;
      $("lockErr").textContent = "";
      const failUnlock = () => {
        $("lockErr").textContent = I18N[session.lang].wrongPass;
        triggerInputErrorShake(inputEl, document.querySelector("#authScreen .auth-card"));
      };
      try {
        const record = await dbGet("primary_vault");
        if (!record || !metaRecord) {
          failUnlock();
          return;
        }
        const key = metaRecord.byPass ? await decryptPayload(metaRecord.byPass, pass) : pass;
        const data = await decryptPayload(record, key);
        Object.assign(session, { user: data.profile, docs: data.docs || [], trash: data.trash || [], password: pass, key });
        inputEl.value = "";
        enterApp();
      } catch {
        failUnlock();
      }
    }

    function openSecRecoveryModal() {
      const d = I18N[session.lang], qKey = metaRecord?.secQuestion || "q1";
      $("secModalTitle").textContent = d.secTitle;
      $("secVerifyBtn").textContent = d.secVerify;
      $("secQuestionLabel").textContent = SEC_QUESTIONS[session.lang][qKey] || SEC_QUESTIONS.fr.q1;
      $("secAnswerInput").value = ""; $("secNewPass").value = ""; $("secConfirmPass").value = "";
      $("secResetFields").style.display = "none"; $("secVerifyBtn").style.display = "inline-flex";
      $("secErr").textContent = ""; $("secOk").textContent = "";
      $("secModal").classList.add("open");
      pushNavState({ modal: "secModal", tab: session.currentTab });
    }

    async function verifySecurityAnswer() {
      const ansEl = $("secAnswerInput");
      const ans = ansEl.value.trim();
      $("secErr").textContent = ""; $("secOk").textContent = "";
      if (!metaRecord || (await sha256Hex(ans)) !== metaRecord.answerHash) {
        $("secErr").textContent = I18N[session.lang].secWrong;
        triggerInputErrorShake(ansEl, document.querySelector("#secModal .modal"));
        return;
      }
      $("secOk").textContent = I18N[session.lang].secVerified;
      $("secResetFields").style.display = "flex"; $("secVerifyBtn").style.display = "none";
    }

    async function resetPasswordFromSecurity() {
      const pass = $("secNewPass").value;
      if (!pass || pass !== $("secConfirmPass").value) { $("secErr").textContent = I18N[session.lang].secWrongPass; return; }
      if (!metaRecord.byAns) { $("secErr").textContent = say("Déverrouillez d’abord avec l’ancien mot de passe.", "Unlock with your old password first."); return; }
      const key = await decryptPayload(metaRecord.byAns, norm($("secAnswerInput").value));
      metaRecord.byPass = await encryptPayload(key, pass);
      await putAll(metaRecord);
      closeModal("secModal");
      showToast(I18N[session.lang].passUpdated);
    }

    function enterApp() {
      $("authScreen").style.display = "none";
      $("app").classList.add("visible");
      renderAvatars(); renderProfile(); renderVault(); updateDeviceStorageMeter();
      try { history.replaceState({ tab: "vault" }, "", ""); } catch {}
      switchTab("vault", true);
    }

    function syncAuthHero() {
      const d = I18N[session.lang];
      const isLock = $("lockView") && $("lockView").style.display !== "none";
      if ($("authHeroTitle")) $("authHeroTitle").textContent = isLock ? d.signInTitle : d.authHeroTitle;
      if ($("authHeroSub")) $("authHeroSub").textContent = isLock ? d.signInSub : d.authHeroSub;
    }

    function lockApp() {
      Object.assign(session, { user: null, password: null, key: null, docs: [], trash: [], activeDocId: null });
      document.querySelectorAll(".modal-backdrop").forEach(m => m.classList.remove("open"));
      ["pinnedGrid","todayGrid","archiveGrid","cardsGrid","docStage","topAvatarStatic","settingsAvatarPreview"].forEach(id => { if ($(id)) $(id).innerHTML = ""; });
      ["lockPassword","searchInput","currPassInput","newPassInput","confirmNewPassInput","editSecAnswer"].forEach(id => { if ($(id)) $(id).value = ""; });
      if ($("editSecQuestion")) $("editSecQuestion").disabled = true;
      if ($("editSecAnswer")) $("editSecAnswer").disabled = true;
      document.querySelectorAll('#tabSettings .pass-eye-btn').forEach(b => b.style.color = 'var(--muted)');
      $("app").classList.remove("visible"); $("authScreen").style.display = "flex";
      $("setupView").style.display = "none"; $("lockView").style.display = "flex";
      syncAuthHero();
    }

    function toggleMenu(e, id) {
      e.stopPropagation();
      const target = $(id), btn = $("menuToggleBtn"), isOpen = target.classList.contains("open");
      closeMenus();
      if (!isOpen) { target.classList.add("open"); if (btn) btn.classList.add("menu-open"); }
    }

    function closeMenus() {
      document.querySelectorAll(".pop-menu").forEach(m => m.classList.remove("open"));
      const btn = $("menuToggleBtn");
      if (btn) btn.classList.remove("menu-open");
    }

    function setLang(lang) {
      session.lang = lang === "en" ? "en" : "fr";
      document.documentElement.lang = session.lang;
      document.documentElement.dir = "ltr";
      try { localStorage.dvLang = session.lang; } catch {}

      const curLangEl = $("currentLangDisplay");
      if (curLangEl) curLangEl.textContent = session.lang === "en" ? "English" : "Français";
      if ($("langOptFr")) $("langOptFr").classList.toggle("active", session.lang === "fr");
      if ($("langOptEn")) $("langOptEn").classList.toggle("active", session.lang === "en");
      if ($("langDotFr")) $("langDotFr").style.background = session.lang === "fr" ? "rgba(153, 152, 145, 0.18)" : "transparent";
      if ($("langDotEn")) $("langDotEn").style.background = session.lang === "en" ? "rgba(153, 152, 145, 0.18)" : "transparent";

      const d = I18N[session.lang];
      $("authWelcomeText").textContent = d.authWelcome;
      const spWelcomeEl = $("splashWelcome");
      if (spWelcomeEl) spWelcomeEl.textContent = d.splashWelcome;
      const spStartEl = $("splashStartBtn");
      if (spStartEl) spStartEl.textContent = d.splashStartBtn;
      syncAuthHero();
      const regAvEl = $("regAvatarPreview");
      if (regAvEl) regAvEl.title = d.changePhoto;
      document.querySelectorAll("[data-i18n]").forEach(el => { if (d[el.dataset.i18n]) el.textContent = d[el.dataset.i18n]; });
      $("searchInput").placeholder = d.searchPh;
      $("lblLockPass").textContent = d.lblLockPass;
      $("btnUnlock").textContent = d.unlockBtn;
      $("btnForgotSec").textContent = d.forgotSecLink;

      $("aboutDescText").textContent = d.aboutDesc;
      $("howDescText").textContent = d.howDesc;
      $("aboutDevText").innerHTML = d.aboutDevHtml;

      const fileInput = $("docImage");
      if (fileInput && fileInput.files[0]) $("docFileNameDisplay").textContent = fileInput.files[0].name;
      renderStagedImagesPreview();

      const en = session.lang === "en";
      const labels = en
        ? ["First name","Last name","Birth date","Password","Confirm","Security question","Secret answer"]
        : ["Prénom","Nom","Date de naissance","Mot de passe","Confirmer","Question de sécurité","Réponse secrète"];
      document.querySelectorAll("#setupView .line-field label").forEach((l, i) => { if (labels[i]) l.textContent = labels[i]; });
      $("btnCreateVault").textContent = say("Créer Folio", "Create Folio");
      [...$("regSecQuestion").options].forEach(o => o.text = SEC_QUESTIONS[session.lang][o.value]);
      if ($("editSecQuestion")) [...$("editSecQuestion").options].forEach(o => o.text = SEC_QUESTIONS[session.lang][o.value]);
      

      const delInp = $("deleteConfirmInput");
      if (delInp) {
        delInp.placeholder = d.deleteKeyword || "SUPPRIMER";
        checkDeleteConfirmInput();
      }
      if (session.user) { renderVault(); renderProfile(); updateDeviceStorageMeter(); switchTab(session.currentTab, true); }
    }

    function openAccountMenu() {
      switchTab("accountMenu", false);
    }

    function openDeleteAccountTab() {
      const inp = $("deleteConfirmInput");
      const btn = $("deleteAccountPageBtn");
      if (inp) {
        inp.value = "";
        inp.placeholder = I18N[session.lang].deleteKeyword || "SUPPRIMER";
      }
      if (btn) btn.disabled = true;
      switchTab("deleteAccount", false);
    }

    function checkDeleteConfirmInput() {
      const inp = $("deleteConfirmInput");
      const btn = $("deleteAccountPageBtn");
      if (!inp || !btn) return;
      const expected = (I18N[session.lang].deleteKeyword || "SUPPRIMER").toUpperCase();
      btn.disabled = inp.value.trim().toUpperCase() !== expected;
    }

    function openSettingsTab() {
      draftAvatarData = session.user?.avatar || "";
      renderSettingsAvatar(draftAvatarData);
      renderProfile();
      $("currPassInput").value = ""; $("newPassInput").value = ""; $("confirmNewPassInput").value = "";
      $("settingsErr").textContent = ""; $("settingsOk").textContent = "";
      verifyCurrentPassGate();
      switchTab("settings", false);
    }

    function stageAccountAvatar(input) {
      const file = input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => { draftAvatarData = reader.result; renderSettingsAvatar(draftAvatarData); };
      reader.readAsDataURL(file);
    }

    function renderSettingsAvatar(src) {
      const u = session.user;
      const initials = ((u.firstName?.[0] || "") + (u.lastName?.[0] || "")).toUpperCase() || "U";
      $("settingsAvatarPreview").innerHTML = src ? `<img src="${src}" alt="" />` : initials;
    }

    function verifyCurrentPassGate() {
      const curr = $("currPassInput").value, valid = Boolean(session.password && curr === session.password);
      $("newPassInput").disabled = !valid;
      $("confirmNewPassInput").disabled = !valid;
      if ($("editSecQuestion")) $("editSecQuestion").disabled = !valid;
      if ($("editSecAnswer")) $("editSecAnswer").disabled = !valid;
      $("settingsErr").textContent = curr && !valid ? I18N[session.lang].currPassWrong : "";
    }

    async function saveSettingsUnified() {
      const d = I18N[session.lang], curr = $("currPassInput").value, next = $("newPassInput").value, conf = $("confirmNewPassInput").value;
      $("settingsErr").textContent = "";
      if (curr || next || conf) {
        if (curr !== session.password) { $("settingsErr").textContent = d.currPassWrong; return; }
        if (!next || next !== conf) { $("settingsErr").textContent = d.passMismatch; return; }
        metaRecord.byPass = await encryptPayload(session.key, next);
        session.password = next;
      }
      const fn = $("editFirstName").value.trim();
      const ln = $("editLastName").value.trim();
      if (!fn || !ln) { $("settingsErr").textContent = d.regRequired; return; }
      session.user.firstName = fn;
      session.user.lastName = ln;
      session.user.birthDate = $("editBirthDate").value;
      if (metaRecord) {
        metaRecord.secQuestion = $("editSecQuestion").value || "q1";
        const newAns = $("editSecAnswer").value.trim();
        if (newAns) {
          metaRecord.answerHash = await sha256Hex(newAns);
          metaRecord.byAns = await encryptPayload(session.key, norm(newAns));
        }
      }
      if (draftAvatarData !== null) session.user.avatar = draftAvatarData;
      await putAll(await vaultRecord(), metaRecord);
      draftAvatarData = null; renderAvatars(); renderProfile(); showToast(d.passUpdated); switchTab("vault", false);
    }

    function cancelSettingsEdit() {
      draftAvatarData = null; $("settingsAvatarInput").value = ""; renderAvatars(); switchTab("vault", false);
    }

    function switchTab(tab, fromPopstate = false) {
      session.currentTab = tab;
      document.querySelectorAll("[data-tab]").forEach(el => el.classList.toggle("active", el.dataset.tab === tab || (el.dataset.tab === "accountMenu" && (tab === "settings" || tab === "deleteAccount"))));
      $("tabVault").style.display = tab === "vault" ? "flex" : "none";
      $("tabCards").style.display = tab === "cards" ? "flex" : "none";
      if ($("tabTrash")) $("tabTrash").style.display = tab === "trash" ? "flex" : "none";
      if ($("tabAccountMenu")) $("tabAccountMenu").style.display = tab === "accountMenu" ? "flex" : "none";
      $("tabSettings").style.display = tab === "settings" ? "flex" : "none";
      if ($("tabDeleteAccount")) $("tabDeleteAccount").style.display = tab === "deleteAccount" ? "flex" : "none";
      if ($("tabLanguage")) $("tabLanguage").style.display = tab === "language" ? "flex" : "none";
      $("tabAbout").style.display = tab === "about" ? "flex" : "none";
      const hideChrome = (tab === "about" || tab === "settings" || tab === "language" || tab === "accountMenu" || tab === "deleteAccount" || tab === "trash");
      $("searchWrap").style.display = hideChrome ? "none" : "flex";
      const bottomNav = $("bottomStorageNav");
      if (bottomNav) bottomNav.classList.toggle("hidden-on-about", hideChrome);
      const d = I18N[session.lang];
      const headings = {
        vault: d.navLibrary,
        cards: d.navCards,
        trash: d.navTrash,
        accountMenu: d.navSettings,
        settings: d.editAccountTitle,
        deleteAccount: d.deleteAccountTitle,
        language: d.navLanguage,
        about: d.navAbout
      };
      $("pageHeading").textContent = headings[tab] || d.navLibrary;
      if (tab === "cards") renderCardsTab();
      if (tab === "trash") renderTrashTab();
      if (!fromPopstate) pushNavState({ tab });
    }

    function renderAvatars() {
      const u = session.user, initials = ((u.firstName?.[0] || "") + (u.lastName?.[0] || "")).toUpperCase() || "U";
      const html = u.avatar ? `<img src="${u.avatar}" alt="" />` : initials;
      $("topAvatarStatic").innerHTML = html; $("settingsAvatarPreview").innerHTML = html;
    }

    function renderProfile() {
      const u = session.user; if (!u) return;
      $("profileFullName").textContent = `${u.firstName} ${u.lastName}`;
      $("profileHandle").textContent = u.email || "";
      if ($("editFirstName")) $("editFirstName").value = u.firstName || "";
      if ($("editLastName")) $("editLastName").value = u.lastName || "";
      if ($("editBirthPlace")) $("editBirthPlace").value = u.birthPlace || "";
      if ($("editEmail")) $("editEmail").value = u.email || "";
      if ($("editBirthDate")) $("editBirthDate").value = u.birthDate || "";
      if ($("editPhone")) $("editPhone").value = u.phone || "";
      if ($("editSecQuestion")) $("editSecQuestion").value = metaRecord?.secQuestion || "q1";
      if ($("editSecAnswer")) $("editSecAnswer").value = "";
    }

    function openAddModal() {
      saving = false; stagedImages = [];
      $("docTitle").value = "";
      $("docImage").value = "";
      $("docFileNameDisplay").textContent = "—"; $("addFileErr").textContent = "";
      renderStagedImagesPreview();
      $("addModal").classList.add("open");
      pushNavState({ modal: "addModal", tab: session.currentTab });
    }

    function saveDoc() {
      const title = $("docTitle").value.trim();
      if (!title) { showToast(say("Ajoutez un nom de document.", "Add a document name.")); return; }
      const file = $("docImage").files[0];
      if (file && !isAllowedFile(file)) { $("addFileErr").textContent = I18N[session.lang].invalidFileType; showToast(I18N[session.lang].invalidFileType); return; }
      if (saving) return;
      saving = true;


      const docType = "other";
      const imagesPayload = stagedImages.slice();

      const commit = async (payload) => {
        session.docs.unshift({
          id: Date.now(), title, docType, country: "", fields: [], pinValue: "",
          expiry: "", createdAt: new Date().toISOString(),
          fileName: payload.fileName || "", fileSize: payload.fileSize || 0,
          fileType: payload.fileType || "", fileData: payload.fileData || "",
          images: imagesPayload, pin: false
        });
        await persistVault();
        saving = false; stagedImages = [];
        closeModal("addModal"); renderVault();
      };

      if (file) {
        const reader = new FileReader();
        reader.onload = () => commit({ fileName: file.name, fileSize: file.size, fileType: file.type, fileData: reader.result });
        reader.readAsDataURL(file);
      } else commit({});
    }

    async function togglePin(e, id) {
      e.stopPropagation();
      const doc = session.docs.find(x => x.id === id);
      if (!doc) return;
      doc.pin = !doc.pin; await persistVault(); renderVault();
    }

    function formatShortTime(iso) {
      const dt = new Date(iso);
      if (Number.isNaN(dt.getTime())) return "";
      return dt.toLocaleTimeString(session.lang === "en" ? "en-US" : "fr-FR", { hour: "2-digit", minute: "2-digit" });
    }

    function formatAutoDateTime(iso) {
      const dt = new Date(iso);
      if (Number.isNaN(dt.getTime())) return "";
      const locale = session.lang === "en" ? "en-US" : "fr-FR";
      const dateStr = dt.toLocaleDateString(locale, { day: "2-digit", month: "short", year: "numeric" });
      const timeStr = dt.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
      return `${dateStr} · ${timeStr}`;
    }

    function isToday(iso) {
      const dt = new Date(iso), now = new Date();
      return dt.getFullYear() === now.getFullYear() && dt.getMonth() === now.getMonth() && dt.getDate() === now.getDate();
    }

    function getDocFormatKey(doc) {
      const name = (doc.fileName || doc.title || "").toLowerCase();
      const type = (doc.fileType || "").toLowerCase();
      if (type.includes("pdf") || name.endsWith(".pdf")) return "pdf";
      if (type.startsWith("image/") || /\.(jpe?g|png|webp)$/.test(name)) return "img";
      if (/\.(doc|docx|txt)$/.test(name)) return "doc";
      if (/\.(xls|xlsx|ppt|pptx)$/.test(name)) return "sheet";
      return "other";
    }

    function renderFolders() {
      const counts = {
        all: session.docs.length,
        pinned: session.docs.filter(x => x.pin).length,
        pdf: session.docs.filter(x => getDocFormatKey(x) === "pdf").length,
        img: session.docs.filter(x => getDocFormatKey(x) === "img").length,
        doc: session.docs.filter(x => getDocFormatKey(x) === "doc").length
      };
      const chips = [
        { key: "all", label: say("Tous", "All"), count: counts.all },
        { key: "pinned", label: say("Épinglés", "Pinned"), count: counts.pinned },
        { key: "pdf", label: "PDF", count: counts.pdf },
        { key: "img", label: say("Images", "Images"), count: counts.img },
        { key: "doc", label: say("Texte / Docs", "Docs"), count: counts.doc }
      ].filter(c => c.key === "all" || c.count > 0);

      if (session.folder !== "all" && !chips.some(c => c.key === session.folder)) {
        session.folder = "all";
      }

      const strip = $("folderStrip");
      if (chips.length <= 1) {
        strip.style.display = "none";
        strip.innerHTML = "";
        return;
      }
      strip.style.display = "flex";
      strip.innerHTML = chips.map(c => `
        <button class="folder-chip ${session.folder === c.key ? "active" : ""}" onclick="selectFolder('${c.key}')">
          <span>${esc(c.label)}</span>
          <span class="folder-count tabular">${c.count}</span>
        </button>
      `).join("");
    }

    function selectFolder(key) { session.folder = key; renderVault(); }

    function docCardHtml(doc) {
      const d = I18N[session.lang];
      const imgCount = Array.isArray(doc.images) ? doc.images.length : 0;
      const filePart = doc.fileName || (imgCount ? `${imgCount} ${d.imagesSuffix}` : d.noFile);
      const lines = (doc.fields || []).map(f => `${f.label}: ${f.value}`).join(" · ") || (doc.pinValue || "");
      const sizePart = doc.fileSize ? `<span class="tabular" style="font-size:11px;color:var(--muted);flex-shrink:0;">${esc(formatSizeExact(doc.fileSize))}</span>` : "";
      return `
        <div class="doc-card" onclick="openDoc(${doc.id})">
          <div class="doc-card-header">
            <div class="doc-card-title">${esc(doc.title)}</div>
            <button class="pin-mini-btn ${doc.pin ? "pinned" : ""}" title="Pin" onclick="togglePin(event, ${doc.id})">
              <svg class="ico" style="width:15px;height:15px;" viewBox="0 0 24 24"><path d="M12 17v5M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>
            </button>
          </div>
          <div class="doc-card-meta">
            <div class="doc-card-subtitle-row">
              <span class="doc-card-subtitle" title="${esc(filePart)}">${esc(filePart)}</span>
              ${sizePart}
            </div>
            <span class="badge tabular">${esc(formatAutoDateTime(doc.createdAt))}</span>
          </div>
          ${lines ? `<div class="doc-card-preview tabular">${esc(lines)}</div>` : ""}
        </div>
      `;
    }

    function renderVault() {
      renderFolders();
      const q = ($("searchInput").value || "").toLowerCase().trim();
      const filtered = session.docs.filter(doc => {
        const matchFolder =
          session.folder === "all" ||
          (session.folder === "pinned" && doc.pin) ||
          getDocFormatKey(doc) === session.folder;
        const matchQuery = !q || doc.title.toLowerCase().includes(q) || (doc.pinValue || "").toLowerCase().includes(q) || (doc.fileName || "").toLowerCase().includes(q) || (doc.fields || []).some(f => f.value.toLowerCase().includes(q));
        return matchFolder && matchQuery;
      });

      const pinned = filtered.filter(x => x.pin), today = filtered.filter(x => !x.pin && isToday(x.createdAt)), archive = filtered.filter(x => !x.pin && !isToday(x.createdAt));
      $("pinnedSection").style.display = pinned.length ? "flex" : "none"; $("pinnedCount").textContent = pinned.length; $("pinnedGrid").innerHTML = pinned.map(docCardHtml).join("");
      $("todaySection").style.display = today.length ? "flex" : "none"; $("todayCount").textContent = today.length; $("todayGrid").innerHTML = today.map(docCardHtml).join("");
      $("archiveSection").style.display = archive.length ? "flex" : "none"; $("archiveCount").textContent = archive.length; $("archiveGrid").innerHTML = archive.map(docCardHtml).join("");
      $("emptyState").style.display = filtered.length ? "none" : "flex";
      if (session.currentTab === "cards") renderCardsTab();
      updateTrashBadge();
    }

    function renderCardsTab() {
      const d = I18N[session.lang], q = ($("searchInput").value || "").toLowerCase().trim();
      const items = session.docs.filter(doc => (doc.pin || doc.expiry || doc.pinValue) && (!q || doc.title.toLowerCase().includes(q) || (doc.fileName || "").toLowerCase().includes(q)));
      if (!items.length) {
        $("cardsGrid").innerHTML = `<div class="empty-card" style="grid-column:1/-1;cursor:default;"><div style="font-size:13px;color:var(--muted);">${esc(d.emptyTitle)}</div></div>`;
        return;
      }
      $("cardsGrid").innerHTML = items.map(doc => `
        <div class="doc-card" style="min-height:auto;" onclick="openDoc(${doc.id})">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <span style="font-size:14px;font-weight:600;">${esc(doc.title)}</span>
            <span class="badge tabular">${esc(formatAutoDateTime(doc.createdAt))}</span>
          </div>
          <div style="font-size:12.5px;color:var(--muted);word-break:break-all;">${esc(doc.fileName || d.noFile)}</div>
        </div>
      `).join("");
    }

    function openDoc(id) {
      const doc = session.docs.find(x => x.id === id);
      if (!doc) return;
      session.activeDocId = id;
      $("viewTitle").textContent = doc.title;
      const previewHtml = `<div style="padding:10px;color:var(--muted);text-align:center;" class="tabular"><div><strong>${esc(doc.fileName || I18N[session.lang].noFile)}</strong></div><div style="font-size:12px;margin-top:4px;">${formatSizeExact(doc.fileSize)}</div></div>`;
      const imgsHtml = (Array.isArray(doc.images) && doc.images.length)
        ? `<div class="image-preview-strip">${doc.images.map(img => `<img class="image-preview-thumb" style="width:92px;height:92px;" src="${img.data}" alt="${esc(img.name || "")}" />`).join("")}</div>`
        : "";
      const cells = (doc.fields || []).map(f => `<div class="meta-cell"><span>${esc(f.label)}</span><strong class="tabular">${esc(f.value)}</strong></div>`).join("");
      $("docStage").innerHTML = previewHtml + imgsHtml + (cells ? `<div class="meta-box">${cells}</div>` : "");
      $("viewModal").classList.add("open");
      pushNavState({ modal: "viewModal", tab: session.currentTab });
    }

    function downloadCurrentDoc() {
      const doc = session.docs.find(x => x.id === session.activeDocId);
      if (!doc) return;
      const a = document.createElement("a");
      if (doc.fileData) { a.href = doc.fileData; a.download = doc.fileName || `${doc.title}.bin`; }
      else if (Array.isArray(doc.images) && doc.images.length) { a.href = doc.images[0].data; a.download = doc.images[0].name || `${doc.title}.png`; }
      else { a.href = URL.createObjectURL(new Blob([JSON.stringify(doc, null, 2)], { type: "application/json" })); a.download = `${doc.title}.json`; }
      a.click();
    }

    async function shareCurrentDoc() {
      const doc = session.docs.find(x => x.id === session.activeDocId);
      if (!doc) return;
      try {
        if (doc.fileData && navigator.canShare) {
          const blob = await (await fetch(doc.fileData)).blob();
          const file = new File([blob], doc.fileName || doc.title, { type: blob.type || "application/octet-stream" });
          if (navigator.canShare({ files: [file] })) { await navigator.share({ title: doc.title, files: [file] }); return; }
        }
        if (navigator.share) { await navigator.share({ title: doc.title, text: `${doc.title} — ${doc.pinValue || ""}` }); return; }
        downloadCurrentDoc();
      } catch { showToast("OK"); }
    }

    async function deleteCurrentDoc() {
      const idx = session.docs.findIndex(x => x.id === session.activeDocId);
      if (idx === -1) return;
      const [removed] = session.docs.splice(idx, 1);
      session.trash = session.trash || [];
      session.trash.unshift({
        ...removed,
        originalIndex: idx,
        deletedAt: new Date().toISOString()
      });
      await persistVault();
      closeModal("viewModal");
      renderVault();
      showToast(I18N[session.lang].movedToTrashToast);
    }

    function updateTrashBadge() {
      const count = (session.trash || []).length;
      const pill = $("sideTrashCount");
      if (pill) pill.textContent = String(count);
      const emptyBtn = $("emptyTrashBtn");
      if (emptyBtn) emptyBtn.disabled = count === 0;
    }

    let trashSelectionMode = false;
    let trashSelectedIds = new Set();
    let trashLongPressTimer = null;
    let trashLongPressTriggered = false;
    let pendingTrashDeleteAction = null;

    function closeTrashFrameMenu() {
      const menu = $("trashFrameMenu");
      const btn = $("trashFrameMenuBtn");
      if (menu) menu.classList.remove("open");
      if (btn) btn.classList.remove("active");
    }

    function toggleTrashFrameMenu(e) {
      if (e) e.stopPropagation();
      const menu = $("trashFrameMenu");
      const btn = $("trashFrameMenuBtn");
      if (!menu || !btn) return;
      const isOpen = menu.classList.contains("open");
      closeTrashFrameMenu();
      if (!isOpen) {
        updateTrashMenuLabels();
        menu.classList.add("open");
        btn.classList.add("active");
      }
    }

    document.addEventListener("click", (e) => {
      if (!e.target.closest("#trashFrameMenu") && !e.target.closest("#trashFrameMenuBtn")) {
        closeTrashFrameMenu();
      }
    });

    function updateTrashMenuLabels() {
      const total = (session.trash || []).length;
      const count = trashSelectedIds.size;
      const hasSel = count > 0;
      const restoreBtn = $("trashMenuRestoreBtn");
      const deleteBtn = $("trashMenuDeleteBtn");
      const restoreCnt = $("trashMenuRestoreCount");
      const deleteCnt = $("trashMenuDeleteCount");
      const pill = $("trashSelectAllPill");
      const frameTitle = $("trashFrameTitle");

      if (restoreBtn) restoreBtn.disabled = !hasSel;
      if (deleteBtn) deleteBtn.disabled = !hasSel;
      if (restoreCnt) restoreCnt.textContent = hasSel ? `(${count})` : "";
      if (deleteCnt) deleteCnt.textContent = hasSel ? `(${count})` : "";

      if (pill) {
        pill.classList.toggle("visible", trashSelectionMode && total > 0);
        pill.textContent = (count === total && total > 0)
          ? say("Tout désélectionner", "Deselect all")
          : say("Tout sélectionner", "Select all");
      }
      if (frameTitle) {
        frameTitle.textContent = hasSel
          ? say(`${count} sélectionné(s)`, `${count} selected`)
          : I18N[session.lang].trashPageTitle;
      }
      if (restoreBtn) restoreBtn.firstElementChild.textContent = say("Restaurer", "Restore");
      if (deleteBtn) deleteBtn.firstElementChild.textContent = say("Supprimer", "Delete");
    }

    function formatDeletedDateShort(iso) {
      if (!iso) return "";
      const dt = new Date(iso);
      if (Number.isNaN(dt.getTime())) return "";
      return dt.toLocaleDateString(session.lang === "en" ? "en-US" : "fr-FR", { day: "2-digit", month: "short" });
    }

    function toggleTrashItemSelection(id) {
      if (trashSelectedIds.has(id)) {
        trashSelectedIds.delete(id);
      } else {
        trashSelectedIds.add(id);
      }
      if (trashSelectedIds.size === 0) {
        trashSelectionMode = false;
        closeTrashFrameMenu();
      } else {
        trashSelectionMode = true;
      }
      renderTrashTab();
    }

    function toggleSelectAllTrash() {
      const items = session.trash || [];
      if (!items.length) return;
      if (trashSelectedIds.size === items.length) {
        trashSelectedIds.clear();
        trashSelectionMode = false;
        closeTrashFrameMenu();
      } else {
        trashSelectedIds = new Set(items.map(x => x.id));
        trashSelectionMode = true;
      }
      renderTrashTab();
    }

    function onTrashRowPointerDown(e, id) {
      trashLongPressTriggered = false;
      clearTimeout(trashLongPressTimer);
      trashLongPressTimer = setTimeout(() => {
        trashLongPressTriggered = true;
        trashSelectionMode = true;
        trashSelectedIds.add(id);
        if (navigator.vibrate) try { navigator.vibrate(18); } catch {}
        renderTrashTab();
      }, 420);
    }

    function onTrashRowPointerUp() {
      clearTimeout(trashLongPressTimer);
    }

    function onTrashRowClick(id) {
      if (trashLongPressTriggered) {
        trashLongPressTriggered = false;
        return;
      }
      if (trashSelectionMode) {
        toggleTrashItemSelection(id);
      }
    }

    function renderTrashTab() {
      updateTrashBadge();
      const d = I18N[session.lang];
      const items = session.trash || [];
      const validIds = new Set(items.map(x => x.id));
      trashSelectedIds = new Set([...trashSelectedIds].filter(id => validIds.has(id)));
      if (trashSelectedIds.size === 0) trashSelectionMode = false;

      const card = $("trashFrameCard");
      if (card) card.classList.toggle("trash-select-active", trashSelectionMode);
      updateTrashMenuLabels();

      const list = $("trashGrid");
      if (!list) return;

      if (!items.length) {
        closeTrashFrameMenu();
        list.innerHTML = `<div class="empty-card" style="border:none;border-radius:0 0 16px 16px;cursor:default;">
          <div style="font-size:13.5px;font-weight:600;">${esc(d.trashEmptyTitle)}</div>
          <div style="font-size:12px;color:var(--muted);">${esc(d.trashEmptySub)}</div>
        </div>`;
        return;
      }

      list.innerHTML = items.map(doc => {
        const imgCount = Array.isArray(doc.images) ? doc.images.length : 0;
        const fileLabel = doc.fileName || doc.title || (imgCount ? `${imgCount} ${d.imagesSuffix}` : d.noFile);
        const sizeLabel = formatSizeExact(doc.fileSize || 0);
        const dateLabel = formatDeletedDateShort(doc.deletedAt);
        const isSel = trashSelectedIds.has(doc.id);
        return `
          <div class="trash-row ${isSel ? "trash-selected" : ""}" data-trash-id="${doc.id}"
               onpointerdown="onTrashRowPointerDown(event, ${doc.id})"
               onpointerup="onTrashRowPointerUp()"
               onpointerleave="onTrashRowPointerUp()"
               onpointercancel="onTrashRowPointerUp()"
               onclick="onTrashRowClick(${doc.id})">
            <div class="trash-row-main">
              <span class="trash-row-name">${esc(fileLabel)}</span>
              <span class="trash-row-meta tabular">
                <span>${esc(sizeLabel)}</span>
                ${dateLabel ? `<span class="trash-row-dot">•</span><span>${esc(dateLabel)}</span>` : ""}
              </span>
            </div>
            <span class="trash-check-slot" aria-hidden="true">
              <span class="trash-check-circle">${isSel ? "✓" : ""}</span>
            </span>
          </div>
        `;
      }).join("");
    }

    async function restoreSelectedTrash() {
      if (!trashSelectedIds.size) return;
      closeTrashFrameMenu();
      const ids = new Set(trashSelectedIds);
      const remaining = [];
      const toRestore = [];
      for (const item of (session.trash || [])) {
        if (ids.has(item.id)) toRestore.push(item);
        else remaining.push(item);
      }
      session.trash = remaining;
      toRestore.forEach(item => {
        const origIdx = typeof item.originalIndex === "number" ? item.originalIndex : 0;
        const restored = { ...item };
        delete restored.originalIndex;
        delete restored.deletedAt;
        const insertAt = Math.max(0, Math.min(session.docs.length, origIdx));
        session.docs.splice(insertAt, 0, restored);
      });
      trashSelectedIds.clear();
      trashSelectionMode = false;
      await persistVault();
      renderVault();
      renderTrashTab();
      showToast(I18N[session.lang].restoredToast);
    }

    async function deleteSelectedTrash() {
      if (!trashSelectedIds.size) return;
      closeTrashFrameMenu();
      const ids = new Set(trashSelectedIds);
      session.trash = (session.trash || []).filter(x => !ids.has(x.id));
      trashSelectedIds.clear();
      trashSelectionMode = false;
      await persistVault();
      renderTrashTab();
      updateDeviceStorageMeter();
      showToast(I18N[session.lang].deletedForeverToast);
    }

    async function restoreFromTrash(id) {
      trashSelectedIds = new Set([id]);
      await restoreSelectedTrash();
    }

    async function deleteTrashItemForever(id) {
      trashSelectedIds = new Set([id]);
      await deleteSelectedTrash();
    }

    async function emptyTrash() {
      trashSelectedIds = new Set((session.trash || []).map(x => x.id));
      await deleteSelectedTrash();
    }

    function copyText(text) { navigator.clipboard?.writeText(text); showToast(I18N[session.lang].copied); }

    function showToast(msg) {
      const t = $("toast"); t.textContent = msg; t.classList.add("show");
      setTimeout(() => t.classList.remove("show"), 1800);
    }

    function openDeleteAccountModal() {
      const d = I18N[session.lang];
      $("deleteConfirmTitle").textContent = d.deleteAccountConfirmTitle;
      $("deleteConfirmMessage").textContent = d.deleteAccountConfirm;
      $("deleteConfirmCancelBtn").textContent = d.cancelBtn;
      $("deleteConfirmProceedBtn").textContent = d.deleteAccountConfirmProceed;
      $("deleteConfirmModal").classList.add("open");
    }

    function closeDeleteConfirmModal() {
      pendingTrashDeleteAction = null;
      $("deleteConfirmModal").classList.remove("open");
    }

    async function proceedToFarewell() {
      const d = I18N[session.lang];
      $("deleteConfirmModal").classList.remove("open");
      if (typeof pendingTrashDeleteAction === "function") {
        const fn = pendingTrashDeleteAction;
        pendingTrashDeleteAction = null;
        await fn();
        return;
      }
      $("farewellTitle").textContent = d.farewellTitle;
      $("farewellMessage").textContent = d.farewellMsg;
      $("farewellOkBtn").textContent = d.farewellCta;
      $("farewellModal").classList.add("open");
    }

    async function finalizeAccountDeletion() {
      try {
        if (dbInstance) { dbInstance.close(); dbInstance = null; }
        await new Promise((resolve) => {
          const req = indexedDB.deleteDatabase(DB_NAME);
          req.onsuccess = resolve;
          req.onerror = resolve;
          req.onblocked = resolve;
        });
      } catch {}
      session = { lang: session.lang, user: null, password: null, key: null, docs: [], trash: [], activeDocId: null, currentTab: "vault", folder: "all" };
      metaRecord = null;
      regAvatarData = "";
      draftAvatarData = null;
      stagedImages = [];
      $("farewellModal").classList.remove("open");
      $("app").classList.remove("visible");
      $("authScreen").style.display = "flex";
      $("lockView").style.display = "none";
      $("setupView").style.display = "flex";
      syncAuthHero();
      ["regFirstName","regLastName","regBirthPlace","regEmail","regBirthDate","regPhone","regPassword","regPasswordConfirm","regSecAnswer"].forEach(id => { if ($(id)) $(id).value = ""; });
      $("regAvatarPreview").innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="icon" style="width:40px;height:40px;vertical-align:middle;fill:currentColor;overflow:hidden;" version="1.1" viewBox="-399.36 -399.36 1822.72 1822.72" stroke="currentColor" stroke-width="69.632"><path d="M564.8384 282.0096c31.9488 0 47.9232 0 60.416 7.8848a51.9168 51.9168 0 0 1 5.2224 3.6864c11.4688 9.4208 16.4864 24.576 26.624 54.8864 1.3312 4.096 2.048 6.144 2.8672 7.8848 4.608 9.5232 13.312 15.872 23.8592 17.2032 1.9456 0.2048 4.096 0.2048 8.704 0.2048 29.696 0 47.3088 1.4336 61.44 8.6016a81.92 81.92 0 0 1 35.4304 35.1232c9.216 17.8176 9.216 41.3696 9.216 88.2688v80.6912c0 69.3248 0.1024 103.936-19.456 126.976a82.3296 82.3296 0 0 1-9.216 9.1136c-22.9376 19.5584-57.6512 19.456-126.976 19.456l-262.144-0.3072c-69.2224 0-103.8336 0-126.8736-19.6608a82.3296 82.3296 0 0 1-9.0112-9.216C225.28 690.0736 225.28 655.36 225.28 586.24v-80.4864c0-47.7184 0-71.68 9.728-89.8048a81.92 81.92 0 0 1 33.5872-33.5872c14.4384-7.68 32.6656-9.216 63.7952-9.6256 3.9936 0 5.9392 0 7.5776-0.2048a30.5152 30.5152 0 0 0 24.2688-17.6128 71.8848 71.8848 0 0 0 2.4576-6.8608c10.24-30.1056 15.36-45.1584 26.8288-54.4768a51.2 51.2 0 0 1 5.12-3.6864c12.3904-7.7824 28.4672-7.7824 60.2112-7.7824h105.984zM512 439.6032a102.4 102.4 0 1 0 0 204.8 102.4 102.4 0 0 0 0-204.8z"></path></svg><input id="regAvatarInput" type="file" accept="image/*" style="display:none;" onchange="previewAvatar(this)" />`;
      await updateDeviceStorageMeter();
    }


    /* ===== Built-in Document Scanner (Camera -> Smart Crop -> Enhance -> PDF) ===== */
    let scanStream = null;
    let scanFacing = "environment";
    let scanSrcCanvas = null;      // original full-res captured image
    let scanWarpedBase = null;     // perspective-warped color ImageData
    let scanCorners = [];          // 4 points [{x,y}, ...] in scanSrcCanvas coords (TL, TR, BR, BL)
    let scanDragIdx = -1;
    let scanFilter = "scanner_hd";
    let scanStrength = 75;
    let scanFinalA4Canvas = document.createElement("canvas");
    let scanSaving = false;

    function openScannerModal() {
      $("scannerModal").classList.add("open");
      pushNavState({ modal: "scannerModal", tab: session.currentTab });
      $("scannerErr").textContent = "";
      showScannerStep("camera");
      startScannerCamera();
    }

    function closeScannerModal() {
      stopScannerCamera();
      $("scannerModal").classList.remove("open");
    }

    function showScannerStep(step) {
      $("scannerStepCamera").style.display = step === "camera" ? "flex" : "none";
      $("scannerStepCrop").style.display = step === "crop" ? "flex" : "none";
      $("scannerStepReview").style.display = step === "review" ? "flex" : "none";
    }

    async function startScannerCamera() {
      stopScannerCamera();
      const video = $("scannerVideo");
      const fallback = $("scannerFallbackMsg");
      const guide = $("scannerGuide");
      video.style.display = "block";
      guide.style.display = "block";
      fallback.style.display = "none";

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        video.style.display = "none";
        guide.style.display = "none";
        fallback.style.display = "flex";
        return;
      }
      try {
        scanStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: scanFacing }, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false
        });
        video.srcObject = scanStream;
        await video.play();
      } catch {
        video.style.display = "none";
        guide.style.display = "none";
        fallback.style.display = "flex";
      }
    }

    function stopScannerCamera() {
      if (scanStream) {
        scanStream.getTracks().forEach(t => t.stop());
        scanStream = null;
      }
      const video = $("scannerVideo");
      if (video) video.srcObject = null;
    }

    function switchScannerCamera() {
      scanFacing = scanFacing === "environment" ? "user" : "environment";
      startScannerCamera();
    }

    function captureScannerFrame() {
      const video = $("scannerVideo");
      if (!video || !video.videoWidth) {
        $("scannerFileFallback").click();
        return;
      }
      const c = document.createElement("canvas");
      const maxDim = 1800;
      let w = video.videoWidth, h = video.videoHeight;
      if (Math.max(w, h) > maxDim) {
        const s = maxDim / Math.max(w, h);
        w = Math.round(w * s); h = Math.round(h * s);
      }
      c.width = w; c.height = h;
      c.getContext("2d").drawImage(video, 0, 0, w, h);
      stopScannerCamera();
      enterCropStep(c);
    }

    function loadScannerFallbackImage(input) {
      const file = input.files && input.files[0];
      if (!file) return;
      input.value = "";
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const c = document.createElement("canvas");
          const maxDim = 1800;
          let w = img.width, h = img.height;
          if (Math.max(w, h) > maxDim) {
            const s = maxDim / Math.max(w, h);
            w = Math.round(w * s); h = Math.round(h * s);
          }
          c.width = w; c.height = h;
          c.getContext("2d").drawImage(img, 0, 0, w, h);
          stopScannerCamera();
          enterCropStep(c);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    }

    function retakeScannerPhoto() {
      $("scannerErr").textContent = "";
      showScannerStep("camera");
      startScannerCamera();
    }

    function detectSmartCorners(srcCanvas) {
      const w = srcCanvas.width, h = srcCanvas.height;
      const smallW = 160, smallH = Math.max(80, Math.round(h * (smallW / w)));
      const tmp = document.createElement("canvas");
      tmp.width = smallW; tmp.height = smallH;
      const tctx = tmp.getContext("2d");
      tctx.drawImage(srcCanvas, 0, 0, smallW, smallH);
      const data = tctx.getImageData(0, 0, smallW, smallH).data;

      const gray = new Float32Array(smallW * smallH);
      let sum = 0;
      for (let i = 0; i < smallW * smallH; i++) {
        const g = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
        gray[i] = g;
        sum += g;
      }
      const mean = sum / (smallW * smallH);
      const thresh = Math.min(200, Math.max(95, mean * 1.08));

      let minSum = Infinity, maxSum = -Infinity, minDiff = Infinity, maxDiff = -Infinity;
      let tl = null, br = null, tr = null, bl = null;
      let found = 0;

      for (let y = 2; y < smallH - 2; y++) {
        for (let x = 2; x < smallW - 2; x++) {
          const idx = y * smallW + x;
          if (gray[idx] > thresh) {
            // Confirm bright pixel is part of a bright edge (gradient check)
            const gx = Math.abs(gray[idx + 1] - gray[idx - 1]);
            const gy = Math.abs(gray[idx + smallW] - gray[idx - smallW]);
            if (gx + gy > 18) {
              const s = x + y;
              const d = x - y;
              if (s < minSum) { minSum = s; tl = { x, y }; }
              if (s > maxSum) { maxSum = s; br = { x, y }; }
              if (d > maxDiff) { maxDiff = d; tr = { x, y }; }
              if (d < minDiff) { minDiff = d; bl = { x, y }; }
              found++;
            }
          }
        }
      }

      const padX = w * 0.08, padY = h * 0.07;
      const fallback = [
        { x: padX, y: padY },
        { x: w - padX, y: padY },
        { x: w - padX, y: h - padY },
        { x: padX, y: h - padY }
      ];

      if (found < 60 || !tl || !tr || !br || !bl) return fallback;
      const sx = w / smallW, sy = h / smallH;
      const pts = [
        { x: Math.max(0, Math.min(w, tl.x * sx)), y: Math.max(0, Math.min(h, tl.y * sy)) },
        { x: Math.max(0, Math.min(w, tr.x * sx)), y: Math.max(0, Math.min(h, tr.y * sy)) },
        { x: Math.max(0, Math.min(w, br.x * sx)), y: Math.max(0, Math.min(h, br.y * sy)) },
        { x: Math.max(0, Math.min(w, bl.x * sx)), y: Math.max(0, Math.min(h, bl.y * sy)) }
      ];
      // Sanity check area via shoelace formula
      let area = 0;
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        area += pts[i].x * pts[j].y - pts[j].x * pts[i].y;
      }
      area = Math.abs(area) / 2;
      if (area < w * h * 0.12) return fallback;
      return pts;
    }

    function enterCropStep(srcCanvas) {
      scanSrcCanvas = srcCanvas;
      scanCorners = detectSmartCorners(srcCanvas);
      showScannerStep("crop");
      const cropCanvas = $("scannerCropCanvas");
      cropCanvas.width = srcCanvas.width;
      cropCanvas.height = srcCanvas.height;
      bindScannerCropEvents(cropCanvas);
      drawScannerCropCanvas();
    }

    function drawScannerCropCanvas() {
      const c = $("scannerCropCanvas");
      if (!c || !scanSrcCanvas) return;
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(scanSrcCanvas, 0, 0);

      // Dim outside polygon
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.beginPath();
      ctx.rect(0, 0, c.width, c.height);
      ctx.moveTo(scanCorners[0].x, scanCorners[0].y);
      for (let i = 1; i < 4; i++) ctx.lineTo(scanCorners[i].x, scanCorners[i].y);
      ctx.closePath();
      ctx.fill("evenodd");
      ctx.restore();

      // Draw border lines
      const strokeW = Math.max(3, Math.round(c.width / 240));
      ctx.save();
      ctx.strokeStyle = "#8fa8ff";
      ctx.lineWidth = strokeW;
      ctx.beginPath();
      ctx.moveTo(scanCorners[0].x, scanCorners[0].y);
      for (let i = 1; i < 4; i++) ctx.lineTo(scanCorners[i].x, scanCorners[i].y);
      ctx.closePath();
      ctx.stroke();

      // Draw draggable corner handles
      const r = Math.max(14, Math.round(c.width / 42));
      scanCorners.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(143,168,255,0.92)";
        ctx.fill();
        ctx.lineWidth = Math.max(2, strokeW * 0.8);
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();
      });
      ctx.restore();
    }

    function getCanvasPointerPos(canvas, e) {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      // Handle object-fit: contain scaling
      const scale = Math.min(rect.width / canvas.width, rect.height / canvas.height);
      const dispW = canvas.width * scale;
      const dispH = canvas.height * scale;
      const offX = (rect.width - dispW) / 2;
      const offY = (rect.height - dispH) / 2;
      return {
        x: Math.max(0, Math.min(canvas.width, (clientX - rect.left - offX) / scale)),
        y: Math.max(0, Math.min(canvas.height, (clientY - rect.top - offY) / scale))
      };
    }

    function bindScannerCropEvents(canvas) {
      if (canvas.dataset.bound === "1") return;
      canvas.dataset.bound = "1";

      const onDown = (e) => {
        const pos = getCanvasPointerPos(canvas, e);
        const hitR = Math.max(36, canvas.width / 12);
        let best = -1, bestD = hitR;
        scanCorners.forEach((p, idx) => {
          const d = Math.hypot(p.x - pos.x, p.y - pos.y);
          if (d < bestD) { bestD = d; best = idx; }
        });
        scanDragIdx = best;
        if (best > -1) e.preventDefault();
      };
      const onMove = (e) => {
        if (scanDragIdx < 0) return;
        e.preventDefault();
        scanCorners[scanDragIdx] = getCanvasPointerPos(canvas, e);
        drawScannerCropCanvas();
      };
      const onUp = () => { scanDragIdx = -1; };

      canvas.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    }

    // Solve 8x8 linear system for Homography matrix mapping dest -> src
    function computeHomography(srcPts, dstPts) {
      const A = [], b = [];
      for (let i = 0; i < 4; i++) {
        const sx = srcPts[i].x, sy = srcPts[i].y;
        const dx = dstPts[i].x, dy = dstPts[i].y;
        A.push([dx, dy, 1, 0, 0, 0, -dx * sx, -dy * sx]);
        b.push(sx);
        A.push([0, 0, 0, dx, dy, 1, -dx * sy, -dy * sy]);
        b.push(sy);
      }
      // Gaussian elimination
      for (let i = 0; i < 8; i++) {
        let maxR = i;
        for (let r = i + 1; r < 8; r++) {
          if (Math.abs(A[r][i]) > Math.abs(A[maxR][i])) maxR = r;
        }
        [A[i], A[maxR]] = [A[maxR], A[i]];
        [b[i], b[maxR]] = [b[maxR], b[i]];
        const piv = A[i][i] || 1e-12;
        for (let c = i; c < 8; c++) A[i][c] /= piv;
        b[i] /= piv;
        for (let r = 0; r < 8; r++) {
          if (r === i) continue;
          const f = A[r][i];
          for (let c = i; c < 8; c++) A[r][c] -= f * A[i][c];
          b[r] -= f * b[i];
        }
      }
      return b; // h0..h7 with h8=1
    }

    function applyPerspectiveAndEnhance() {
      const [tl, tr, br, bl] = scanCorners;
      const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
      let outW = Math.round(Math.max(dist(tl, tr), dist(bl, br)));
      let outH = Math.round(Math.max(dist(tl, bl), dist(tr, br)));
      const maxOut = 1500;
      if (Math.max(outW, outH) > maxOut) {
        const s = maxOut / Math.max(outW, outH);
        outW = Math.round(outW * s);
        outH = Math.round(outH * s);
      }
      outW = Math.max(100, outW);
      outH = Math.max(100, outH);

      const dstPts = [
        { x: 0, y: 0 },
        { x: outW - 1, y: 0 },
        { x: outW - 1, y: outH - 1 },
        { x: 0, y: outH - 1 }
      ];
      const H = computeHomography(scanCorners, dstPts);

      const sctx = scanSrcCanvas.getContext("2d");
      const sw = scanSrcCanvas.width, sh = scanSrcCanvas.height;
      const sdata = sctx.getImageData(0, 0, sw, sh).data;

      const outCanvas = document.createElement("canvas");
      outCanvas.width = outW; outCanvas.height = outH;
      const octx = outCanvas.getContext("2d");
      const outImg = octx.createImageData(outW, outH);
      const od = outImg.data;

      for (let y = 0; y < outH; y++) {
        for (let x = 0; x < outW; x++) {
          const den = H[6] * x + H[7] * y + 1;
          const sx = (H[0] * x + H[1] * y + H[2]) / den;
          const sy = (H[3] * x + H[4] * y + H[5]) / den;
          const ix = Math.max(0, Math.min(sw - 1, Math.round(sx)));
          const iy = Math.max(0, Math.min(sh - 1, Math.round(sy)));
          const si = (iy * sw + ix) * 4;
          const di = (y * outW + x) * 4;
          od[di] = sdata[si];
          od[di + 1] = sdata[si + 1];
          od[di + 2] = sdata[si + 2];
          od[di + 3] = 255;
        }
      }

      scanWarpedBase = outImg;
      scanFilter = "scanner_hd";
      scanStrength = 75;
      if ($("scannerEnhanceStrength")) $("scannerEnhanceStrength").value = 75;
      if ($("scannerStrengthVal")) $("scannerStrengthVal").textContent = "75%";
      document.querySelectorAll(".scanner-chip").forEach(ch => {
        ch.classList.toggle("active", ch.dataset.filter === "scanner_hd");
      });

      const today = new Date().toISOString().slice(0, 10);
      $("scannerPdfName").value = `Scan-${today}`;
      renderScannerEnhancedPreview();
      showScannerStep("review");
    }

    function setScannerFilter(mode, btn) {
      scanFilter = mode;
      document.querySelectorAll(".scanner-chip").forEach(ch => ch.classList.remove("active"));
      if (btn) btn.classList.add("active");
      renderScannerEnhancedPreview();
    }

    function onScannerStrengthInput(val) {
      scanStrength = Number(val) || 75;
      if ($("scannerStrengthVal")) $("scannerStrengthVal").textContent = `${scanStrength}%`;
      renderScannerEnhancedPreview();
    }

    function autoTrimPaperEdges(canvas, whiteThreshold = 232) {
      const w = canvas.width;
      const h = canvas.height;
      const ctx = canvas.getContext("2d");
      const data = ctx.getImageData(0, 0, w, h).data;

      // Helper to test if a pixel is ink/content (non-white)
      const isInk = (idx) => data[idx] < whiteThreshold || data[idx + 1] < whiteThreshold || data[idx + 2] < whiteThreshold;

      // Scan from outer borders inward, requiring at least a small cluster of ink pixels to ignore dust specks
      let top = 0, bottom = h - 1, left = 0, right = w - 1;
      const minRowInk = Math.max(2, Math.floor(w * 0.004));
      const minColInk = Math.max(2, Math.floor(h * 0.004));

      for (let y = 0; y < h; y++) {
        let count = 0;
        for (let x = 0; x < w; x++) {
          if (isInk((y * w + x) * 4)) { count++; if (count >= minRowInk) break; }
        }
        if (count >= minRowInk) { top = y; break; }
      }
      for (let y = h - 1; y >= top; y--) {
        let count = 0;
        for (let x = 0; x < w; x++) {
          if (isInk((y * w + x) * 4)) { count++; if (count >= minRowInk) break; }
        }
        if (count >= minRowInk) { bottom = y; break; }
      }
      for (let x = 0; x < w; x++) {
        let count = 0;
        for (let y = top; y <= bottom; y++) {
          if (isInk((y * w + x) * 4)) { count++; if (count >= minColInk) break; }
        }
        if (count >= minColInk) { left = x; break; }
      }
      for (let x = w - 1; x >= left; x--) {
        let count = 0;
        for (let y = top; y <= bottom; y++) {
          if (isInk((y * w + x) * 4)) { count++; if (count >= minColInk) break; }
        }
        if (count >= minColInk) { right = x; break; }
      }

      // Add a tiny clean breathing margin around the detected text/content
      const padX = Math.round(w * 0.015);
      const padY = Math.round(h * 0.015);
      left = Math.max(0, left - padX);
      right = Math.min(w - 1, right + padX);
      top = Math.max(0, top - padY);
      bottom = Math.min(h - 1, bottom + padY);

      const cw = right - left + 1;
      const ch = bottom - top + 1;

      // Avoid over-cropping if the page is nearly blank
      if (cw < w * 0.15 || ch < h * 0.15) return canvas;

      const trimmed = document.createElement("canvas");
      trimmed.width = cw;
      trimmed.height = ch;
      trimmed.getContext("2d").drawImage(canvas, left, top, cw, ch, 0, 0, cw, ch);
      return trimmed;
    }

    function applyUnsharpSharpen(canvas, amount = 0.55) {
      const w = canvas.width;
      const h = canvas.height;
      const ctx = canvas.getContext("2d");
      const src = ctx.getImageData(0, 0, w, h);
      const sd = src.data;
      const out = ctx.createImageData(w, h);
      const od = out.data;

      // 3x3 sharpening kernel
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = (y * w + x) * 4;
          for (let c = 0; c < 3; c++) {
            const center = sd[i + c];
            const avg = (
              sd[((y - 1) * w + x) * 4 + c] +
              sd[((y + 1) * w + x) * 4 + c] +
              sd[(y * w + (x - 1)) * 4 + c] +
              sd[(y * w + (x + 1)) * 4 + c]
            ) * 0.25;
            const sharp = center + (center - avg) * (1.2 * amount);
            od[i + c] = Math.max(0, Math.min(255, sharp));
          }
          od[i + 3] = 255;
        }
      }
      ctx.putImageData(out, 0, 0);
    }

    function processScannerImageA4(srcImageData, mode, strengthPercent) {
      const w = srcImageData.width;
      const h = srcImageData.height;
      const srcCanvas = document.createElement("canvas");
      srcCanvas.width = w;
      srcCanvas.height = h;
      const sctx = srcCanvas.getContext("2d");
      sctx.putImageData(srcImageData, 0, 0);

      if (mode === "orig") return srcCanvas;

      // Shave off rough warped outer border edges (2.2%) to remove desk/shadow artifacts
      const edgeCutX = Math.round(w * 0.022);
      const edgeCutY = Math.round(h * 0.022);
      const innerW = Math.max(80, w - edgeCutX * 2);
      const innerH = Math.max(80, h - edgeCutY * 2);

      const outCanvas = document.createElement("canvas");
      outCanvas.width = innerW;
      outCanvas.height = innerH;
      const octx = outCanvas.getContext("2d");
      octx.drawImage(srcCanvas, edgeCutX, edgeCutY, innerW, innerH, 0, 0, innerW, innerH);

      const imgData = octx.getImageData(0, 0, innerW, innerH);
      const data = imgData.data;

      // Local background illumination estimation for shadow & uneven lighting removal
      const smallW = Math.max(24, Math.round(innerW / 18));
      const smallH = Math.max(24, Math.round(innerH / 18));
      const bgCanvas = document.createElement("canvas");
      bgCanvas.width = smallW;
      bgCanvas.height = smallH;
      const bgCtx = bgCanvas.getContext("2d");
      bgCtx.filter = "blur(4px)";
      bgCtx.drawImage(outCanvas, 0, 0, smallW, smallH);

      const bgUp = document.createElement("canvas");
      bgUp.width = innerW;
      bgUp.height = innerH;
      const bgUpCtx = bgUp.getContext("2d");
      bgUpCtx.drawImage(bgCanvas, 0, 0, innerW, innerH);
      const bgData = bgUpCtx.getImageData(0, 0, innerW, innerH).data;

      const s = strengthPercent / 100;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const br = Math.max(36, bgData[i]);
        const bg = Math.max(36, bgData[i + 1]);
        const bb = Math.max(36, bgData[i + 2]);

        // Normalize lighting against background paper
        let nr = Math.min(255, (r / br) * 250);
        let ng = Math.min(255, (g / bg) * 250);
        let nb = Math.min(255, (b / bb) * 250);

        if (mode === "scanner_hd") {
          let lum = 0.299 * nr + 0.587 * ng + 0.114 * nb;
          // Push background paper to crisp pure white and darken ink/text sharply
          const whitePoint = 228 - 22 * s;
          const blackPoint = 128 + 34 * s;
          if (lum >= whitePoint) {
            lum = 255;
          } else if (lum <= blackPoint * 0.65) {
            // Deep rich black text (no faded gray)
            lum = Math.max(0, lum * (0.28 - 0.12 * s));
          } else {
            // Steep smooth S-curve between dark text and pure white paper
            let t = (lum - blackPoint * 0.65) / Math.max(1, whitePoint - blackPoint * 0.65);
            t = Math.max(0, Math.min(1, t));
            t = Math.pow(t, 1.45 + 0.65 * s);
            lum = t * 255;
          }
          data[i] = data[i + 1] = data[i + 2] = Math.round(lum);
        } else if (mode === "color_clean") {
          const lum = 0.299 * nr + 0.587 * ng + 0.114 * nb;
          const sat = Math.max(nr, ng, nb) - Math.min(nr, ng, nb);
          const whitePoint = 232 - 18 * s;

          if (lum >= whitePoint && sat < 26) {
            // Clean pure white paper background
            data[i] = data[i + 1] = data[i + 2] = 255;
          } else if (sat < 30 && lum < 165) {
            // Darken black/dark-gray text sharply while keeping colored stamps untouched
            let dark = (lum / 165);
            dark = Math.pow(Math.max(0, dark), 1.6 + 0.8 * s);
            const v = Math.round(dark * 120);
            data[i] = data[i + 1] = data[i + 2] = v;
          } else {
            // Keep and slightly deepen colored ink, stamps, and logos
            const gain = 1.15 + 0.45 * s;
            nr = (nr - 128) * gain + 128 - 10 * s;
            ng = (ng - 128) * gain + 128 - 10 * s;
            nb = (nb - 128) * gain + 128 - 10 * s;
            data[i] = Math.max(0, Math.min(255, Math.round(nr)));
            data[i + 1] = Math.max(0, Math.min(255, Math.round(ng)));
            data[i + 2] = Math.max(0, Math.min(255, Math.round(nb)));
          }
        }
      }

      octx.putImageData(imgData, 0, 0);

      // Apply crisp sharpening so text edges look printed & sharp
      applyUnsharpSharpen(outCanvas, 0.45 + 0.5 * s);

      // Auto-trim empty/dirty outer margins so the final A4 sheet looks clean and centered
      return autoTrimPaperEdges(outCanvas, 232);
    }

    function renderScannerEnhancedPreview() {
      const c = $("scannerPreviewCanvas");
      if (!c || !scanWarpedBase) return;

      const processed = processScannerImageA4(scanWarpedBase, scanFilter, scanStrength);

      // Fit processed document to standard A4 (2480 x 3508 @ 300 DPI) with 3% print margin
      const A4_W = 2480;
      const A4_H = 3508;
      scanFinalA4Canvas.width = A4_W;
      scanFinalA4Canvas.height = A4_H;

      const fctx = scanFinalA4Canvas.getContext("2d");
      fctx.fillStyle = "#ffffff";
      fctx.fillRect(0, 0, A4_W, A4_H);

      const pad = 0.03;
      const maxW = A4_W * (1 - pad * 2);
      const maxH = A4_H * (1 - pad * 2);
      const scale = Math.min(maxW / processed.width, maxH / processed.height);
      const drawW = processed.width * scale;
      const drawH = processed.height * scale;
      const dx = (A4_W - drawW) / 2;
      const dy = (A4_H - drawH) / 2;

      fctx.imageSmoothingEnabled = true;
      fctx.imageSmoothingQuality = "high";
      fctx.drawImage(processed, dx, dy, drawW, drawH);

      // Render scaled preview on screen
      const previewW = 620;
      const previewH = Math.round(previewW * (A4_H / A4_W));
      c.width = previewW;
      c.height = previewH;
      const pctx = c.getContext("2d");
      pctx.drawImage(scanFinalA4Canvas, 0, 0, previewW, previewH);
    }

    // Pure-JS single-page PDF builder embedding a JPEG image
    function buildSinglePagePdfFromJpeg(jpegDataUrl, imgW, imgH, titleText) {
      const b64 = jpegDataUrl.split(",")[1];
      const binStr = atob(b64);
      const jpegBytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) jpegBytes[i] = binStr.charCodeAt(i);

      // Fit image onto A4 (595 x 842 pt) preserving aspect ratio
      const pageW = imgW > imgH ? 842 : 595;
      const pageH = imgW > imgH ? 595 : 842;
      const margin = 18;
      const scale = Math.min((pageW - margin * 2) / imgW, (pageH - margin * 2) / imgH);
      const drawW = (imgW * scale).toFixed(2);
      const drawH = (imgH * scale).toFixed(2);
      const offX = ((pageW - imgW * scale) / 2).toFixed(2);
      const offY = ((pageH - imgH * scale) / 2).toFixed(2);

      const safeTitle = (titleText || "Folio Scan").replace(/[()\\]/g, "");
      const contentStream = `q\n${drawW} 0 0 ${drawH} ${offX} ${offY} cm\n/Im0 Do\nQ\n`;
      const enc = new TextEncoder();

      const chunks = [];
      const offsets = [0];
      let pos = 0;
      const pushStr = s => { const u = enc.encode(s); chunks.push(u); pos += u.length; };
      const pushBytes = u => { chunks.push(u); pos += u.length; };

      pushStr("%PDF-1.4\n%\xFF\xFF\xFF\xFF\n");
      offsets.push(pos);
      pushStr(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);
      offsets.push(pos);
      pushStr(`2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n`);
      offsets.push(pos);
      pushStr(`3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);
      offsets.push(pos);
      pushStr(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`);
      pushBytes(jpegBytes);
      pushStr(`\nendstream\nendobj\n`);
      offsets.push(pos);
      pushStr(`5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);
      offsets.push(pos);
      pushStr(`6 0 obj\n<< /Title (${safeTitle}) /Creator (Folio Scanner) /Producer (Folio Local Vault) >>\nendobj\n`);

      const xrefPos = pos;
      pushStr(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
      for (let i = 1; i < offsets.length; i++) {
        pushStr(String(offsets[i]).padStart(10, "0") + " 00000 n \n");
      }
      pushStr(`trailer\n<< /Size ${offsets.length} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);

      const total = chunks.reduce((a, b) => a + b.length, 0);
      const out = new Uint8Array(total);
      let cur = 0;
      chunks.forEach(u => { out.set(u, cur); cur += u.length; });
      return out;
    }

    async function saveScannedPdf() {
      if (scanSaving) return;
      const c = scanFinalA4Canvas.width ? scanFinalA4Canvas : $("scannerPreviewCanvas");
      if (!c || !c.width) return;
      const rawName = ($("scannerPdfName").value || "").trim();
      const today = new Date().toISOString().slice(0, 10);
      const baseName = rawName || `Scan-${today}`;
      const pdfFileName = baseName.toLowerCase().endsWith(".pdf") ? baseName : `${baseName}.pdf`;

      scanSaving = true;
      $("scannerErr").textContent = "";
      try {
        const jpegUrl = c.toDataURL("image/jpeg", 0.9);
        const pdfBytes = buildSinglePagePdfFromJpeg(jpegUrl, c.width, c.height, baseName);

        // Convert PDF bytes to data URL
        let bin = "";
        for (let i = 0; i < pdfBytes.length; i++) bin += String.fromCharCode(pdfBytes[i]);
        const pdfDataUrl = `data:application/pdf;base64,${btoa(bin)}`;

        session.docs.unshift({
          id: Date.now(),
          title: baseName.replace(/\.pdf$/i, ""),
          docType: "other",
          country: "",
          fields: [],
          pinValue: "",
          expiry: "",
          createdAt: new Date().toISOString(),
          fileName: pdfFileName,
          fileSize: pdfBytes.length,
          fileType: "application/pdf",
          fileData: pdfDataUrl,
          images: [{ name: `${baseName}.jpg`, size: Math.round(jpegUrl.length * 0.75), type: "image/jpeg", data: jpegUrl }],
          pin: false
        });
        await persistVault();
        renderVault();
        closeScannerModal();
        showToast(I18N[session.lang].scannerSavedToast);
      } catch (e) {
        $("scannerErr").textContent = e.message || "Error";
      } finally {
        scanSaving = false;
      }
    }

    function closeModal(id) { $(id).classList.remove("open"); }
    function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }

    function dismissSplash() {
      const sp = $("splashScreen");
      if (!sp) return;
      sp.classList.add("splash-hide");
      document.documentElement.classList.remove("no-scroll");
      document.body.classList.remove("no-scroll");
      setTimeout(() => { sp.style.display = "none"; }, 520);
    }

    (async function init() {
      mountBrandLogos();
      let savedLang = "fr";
      try { savedLang = localStorage.dvLang || "fr"; } catch {}
      setLang(savedLang); applyThemeIcon(); await updateDeviceStorageMeter();
      try {
        metaRecord = await dbGet("vault_meta");
        const existingVault = await dbGet("primary_vault");
        if (existingVault && metaRecord) $("lockView").style.display = "flex";
        else $("setupView").style.display = "flex";
        syncAuthHero();
      } catch (e) {
        console.error("Vault init error:", e);
        $("setupView").style.display = "flex";
        syncAuthHero();
      }
      (function runSplashSequence() {
        const sp = $("splashScreen"),
              logo = $("splashLogo"),
              title = $("splashTitle"),
              welcome = $("splashWelcome"),
              btn = $("splashStartBtn");
        if (!sp || !logo || !title || !welcome || !btn) return;
        document.documentElement.classList.add("no-scroll");
        document.body.classList.add("no-scroll");

        setTimeout(() => { logo.classList.add("show-center"); }, 120);
        setTimeout(() => { title.classList.add("show-title"); }, 420);
        setTimeout(() => { welcome.classList.add("show-welcome"); }, 700);
        setTimeout(() => { btn.classList.add("show-btn"); }, 960);
      })();
    })();
