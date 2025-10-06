// NOTE! This code is for demonstration purposes only and does not contain any kind of
// 		 error handling. MUST be revised before using in production.

// ============================================================================
// CONFIGURATION - Update these values for your environment
// ============================================================================
const CONFIG = {
	// Your Laravel application base URL
	laravelBaseUrl: "https://your-laravel-app.example.com/mfiles-integration",
	
	// Secret key for authorization (should match your Laravel app configuration)
	// IMPORTANT: In production, consider using M-Files vault configuration instead
	secretKey: "your-secret-key-here",
	
	// Dashboard configuration
	dashboardId: "LaravelDashboard",
	tabName: "Laravel Data"
};

// ============================================================================
// Main Application Logic
// ============================================================================

function OnNewShellUI(shellUI) {
	/// <summary>Executed by the UIX when a ShellUI module is started.</summary>
	/// <param name="shellUI" type="MFiles.ShellUI">The shell UI object which was created.</param>

	console.log('[Laravel Integration] UIX module started');
	
	// Register to be notified when a new shell frame is created
	shellUI.Events.Register(
		MFiles.Event.NewShellFrame,
		handleNewShellFrame
	);
	
	console.log('[Laravel Integration] Registered for NewShellFrame events');
}

function handleNewShellFrame(shellFrame) {
	/// <summary>Handles the NewShellFrame event.</summary>
	/// <param name="shellFrame" type="MFiles.ShellFrame">The shell frame object which was created.</param>

	console.log('[Laravel Integration] New shell frame created');
	
	// Wait for the shell frame to be started before using it
	shellFrame.Events.Register(
		MFiles.Event.Started,
		getShellFrameStartedHandler(shellFrame)
	);
}

function getShellFrameStartedHandler(shellFrame) {
	/// <summary>Returns an async handler for the Started event.</summary>
	
	return async () => {
		console.log('[Laravel Integration] Shell frame started');
		
		// Create the tab once at startup (it will be empty initially)
		const laravelTab = await shellFrame.RightPane.AddTab(
			CONFIG.dashboardId,
			CONFIG.tabName,
			"_last"
		);
		
		// Store the tab reference for later updates
		shellFrame._laravelTab = laravelTab;
		
		console.log('[Laravel Integration] Tab created');
		
		// Register for the NewShellListing event to detect when objects are selected
		await shellFrame.Events.Register(
			MFiles.Event.NewShellListing,
			getNewShellListingHandler(shellFrame)
		);
		
		console.log('[Laravel Integration] Registered for NewShellListing events');
	};
}

function getNewShellListingHandler(shellFrame) {
	/// <summary>Returns a handler for when a new shell listing is created.</summary>
	
	return async (shellListing) => {
		console.log('[Laravel Integration] New shell listing created');
		
		// Register for selection changes in this listing
		await shellListing.Events.Register(
			MFiles.Event.SelectionChanged,
			getSelectionChangedHandler(shellFrame, shellListing)
		);
		
		console.log('[Laravel Integration] Registered for SelectionChanged events');
	};
}

function getSelectionChangedHandler(shellFrame, shellListing) {
	/// <summary>Returns a handler for when the selection changes.</summary>
	
	return async (selectedItems) => {
		console.log('[Laravel Integration] Selection changed, count:', selectedItems ? selectedItems.Count : 0);
		
		// Get the tab reference we stored earlier
		const laravelTab = shellFrame._laravelTab;
		
		if (!laravelTab) {
			console.error('[Laravel Integration] Tab reference not found!');
			return;
		}

		// Check if exactly one object is selected
		if (!selectedItems || selectedItems.Count !== 1) {
			// No object or multiple objects selected, hide the tab
			console.log('[Laravel Integration] Not exactly 1 object selected, hiding tab');
			try {
				laravelTab.SetVisible(false);
			} catch (e) {
				console.log('[Laravel Integration] Could not hide tab:', e.message);
			}
			return;
		}
		
		console.log('[Laravel Integration] Exactly 1 object selected, updating dashboard...');

		// Get the first object version
		let objVer = null;
		
		if (selectedItems.ObjectVersions && selectedItems.ObjectVersions.length > 0) {
			objVer = selectedItems.ObjectVersions[0];
			console.log('[Laravel Integration] Got objVer from ObjectVersions[0]');
		}
		
		if (!objVer) {
			console.log('[Laravel Integration] Could not get object version');
			laravelTab.SetVisible(false);
			return;
		}

		// Extract object info - handle M-Files Web v2 structure
		let objectType, objectID, objectVersion;
		
		if (objVer.version_info && objVer.object_info) {
			// M-Files Web v2 structure
			if (objVer.object_info.obj_id) {
				objectType = objVer.object_info.obj_id.type;
				
				if (objVer.object_info.obj_id.item_id) {
					objectID = objVer.object_info.obj_id.item_id.internal_id;
				}
			}
			
			if (objVer.version_info.version) {
				objectVersion = objVer.version_info.version.internal_version || 1;
			}
		}

		if (!objectType || !objectID) {
			console.error('[Laravel Integration] Missing object data - Type:', objectType, 'ID:', objectID);
			laravelTab.SetVisible(false);
			return;
		}

		console.log('[Laravel Integration] Object: Type=' + objectType + ' ID=' + objectID + ' Version=' + objectVersion);

		// Get username (fallback to "unknown")
		let username = "unknown";

		// Build the URL
		const params = new URLSearchParams({
			objectType: objectType.toString(),
			objectID: objectID.toString(),
			objectVersion: (objectVersion || 1).toString(),
			username: username,
			secret: CONFIG.secretKey
		});

		const laravelUrl = `${CONFIG.laravelBaseUrl}?${params.toString()}`;
		console.log('[Laravel Integration] Generated URL:', laravelUrl);

		// Store URL in sessionStorage for the dashboard
		try {
			sessionStorage.setItem('LaravelIntegrationUrl', laravelUrl);
			console.log('[Laravel Integration] URL stored, reloading dashboard...');
		} catch (e) {
			console.error('[Laravel Integration] Could not store URL:', e);
		}

		// Reload the dashboard with new data
		laravelTab.ShowDashboard(CONFIG.dashboardId, { url: laravelUrl, timestamp: Date.now() });
		laravelTab.SetVisible(true);
		
		console.log('[Laravel Integration] Dashboard updated!');
	};
}
