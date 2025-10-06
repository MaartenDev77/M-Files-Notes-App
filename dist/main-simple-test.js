// SIMPLIFIED TEST VERSION - Always shows tab regardless of selection
// This version helps us test if the basic UIX integration works

const CONFIG = {
	laravelBaseUrl: "https://your-laravel-app.example.com/mfiles-integration",
	secretKey: "your-secret-key-here",
	dashboardId: "LaravelDashboard",
	tabName: "TEST Tab"
};

function OnNewShellUI(shellUI) {
	console.log('[TEST] UIX module started - SIMPLIFIED VERSION');
	
	shellUI.Events.Register(
		MFiles.Event.NewShellFrame,
		handleNewShellFrame
	);
	
	console.log('[TEST] Registered for NewShellFrame events');
}

function handleNewShellFrame(shellFrame) {
	console.log('[TEST] New shell frame created');
	
	shellFrame.Events.Register(
		MFiles.Event.Started,
		async () => {
			console.log('[TEST] Shell frame started - adding test tab immediately');
			
			try {
				// Add tab immediately, no selection required
				await shellFrame.RightPane.AddTab(
					CONFIG.dashboardId,
					CONFIG.tabName,
					"_last"
				);
				
				console.log('[TEST] Tab added successfully!');
				
				// Show the dashboard
				await shellFrame.ShowDashboard(CONFIG.dashboardId);
				
				console.log('[TEST] Dashboard shown!');
				
			} catch (error) {
				console.error('[TEST] ERROR adding tab:', error);
				console.error('[TEST] Error details:', error.message);
				console.error('[TEST] Error stack:', error.stack);
			}
		}
	);
}
