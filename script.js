const socialMediaData = {
    platforms: {
        instagram: {
            name: "Instagram",
            followers: 12500, 
            posts: 156, 
            engagement: 4.8,
            reach: 10000,
            impressions: 42000,
            profileViews: 1200, 
            websiteClicks: 45
        },
        twitter: {
            name: "Twitter",
            followers: 8900,
            following: 1200,
            posts: 89,
            engagement: 3.8,
            reach: 12000,
            impressions: 28000,
            profileViews: 800,
            websiteClicks: 32
        },
        facebook: {
            name: "Facebook",
            followers: 5600,
            following: 450,
            posts: 67,
            engagement: 2.9,
            reach: 8900,
            impressions: 15000,
            profileViews: 600,
            websiteClicks: 28
        },
        tiktok: {
            name: "TikTok",
            followers: 18900,
            following: 234,
            posts: 45,
            engagement: 6.7,
            reach: 25000,
            impressions: 68000,
            profileViews: 2100,
            websiteClicks: 67
        }
    },

    recentPosts: [
        {
            id: 1,
            platform: "Instagram",
            content: "Beautiful sunset from my morning hike! 🌅 #nature #hiking",
            date: "2024-01-15",
            likes: 245,
            comments: 18,
            shares: 12,
            reach: 1200
        },
        {
            id: 2,
            platform: "Twitter",
            content: "Just finished reading an amazing book about productivity. Game changer! 📚",
            date: "2024-01-14",
            likes: 89,
            comments: 15,
            shares: 23,
            reach: 800
        },
        {
            id: 3,
            platform: "TikTok",
            content: "Quick cooking hack that will save you time! #cooking #lifehack",
            date: "2024-01-13",
            likes: 1200,
            comments: 45,
            shares: 89,
            reach: 2500
        }
    ],
    
    weeklyStats: {
        totalLikes: 15420,
        totalComments: 890,
        totalShares: 456,
        totalReach: 45200,
        growthRate: 12.5
    }
};

// Make data available globally
window.socialMediaData = socialMediaData;

// Helper function to format numbers
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

// Create platform cards
function createPlatformCards() {
    const dashboardGrid = document.querySelector('.dashboard-grid');
    
    // Clear existing content
    dashboardGrid.innerHTML = '';
    
    // Create platform cards
    Object.values(socialMediaData.platforms).forEach(platform => {
        const card = document.createElement('div');
        card.className = 'card platform-card';
        card.innerHTML = `
            <div class="platform-header">
                <h3>${platform.name}</h3>
                <span class="badge">${platform.followers ? formatNumber(platform.followers) + ' followers' : 'No data'}</span>
            </div>
            <div class="platform-stats">
                <div class="stat">
                    <span class="stat-label">Posts</span>
                    <span class="stat-value">${platform.posts || 0}</span>
                </div>
                <div class="stat">
                    <span class="stat-label">Engagement</span>
                    <span class="stat-value">${(platform.engagement || platform.engagementRate || 0).toFixed(1)}%</span>
                </div>
                <div class="stat">
                    <span class="stat-label">Reach</span>
                    <span class="stat-value">${formatNumber(platform.reach || 0)}</span>
                </div>
            </div>
        `;
        dashboardGrid.appendChild(card);
    });
    
    // Add weekly summary card
    const summaryCard = document.createElement('div');
    summaryCard.className = 'card summary-card';
    summaryCard.innerHTML = `
        <h3>Weekly Summary</h3>
        <div class="summary-stats">
            <div class="stat">
                <span class="stat-label">Total Likes</span>
                <span class="stat-value">${formatNumber(socialMediaData.weeklyStats.totalLikes)}</span>
            </div>
            <div class="stat">
                <span class="stat-label">Total Comments</span>
                <span class="stat-value">${formatNumber(socialMediaData.weeklyStats.totalComments)}</span>
            </div>
            <div class="stat">
                <span class="stat-label">Growth Rate</span>
                <span class="stat-value positive">+${socialMediaData.weeklyStats.growthRate}%</span>
            </div>
        </div>
    `;
    dashboardGrid.appendChild(summaryCard);
}

// Facebook API Integration
let facebookData = null;

// Facebook login function
function facebookLogin() {
  FB.login(function(response) {
    if (response.authResponse) {
      console.log('Welcome! Fetching your information....');
      fetchFacebookData(response.authResponse.accessToken);
    } else {
      console.log('User cancelled login or did not fully authorize.');
    }
  }, {
    scope: 'public_profile,email,pages_read_engagement,pages_show_list'
  });
}

// Fetch Facebook data
function fetchFacebookData(accessToken) {
  // Get user info
  FB.api('/me', { fields: 'id,name,email' }, function(userResponse) {
    console.log('User data:', userResponse);
    
    // Get user's pages (if any)
    FB.api('/me/accounts', function(pagesResponse) {
      console.log('Pages data:', pagesResponse);
      
      if (pagesResponse.data && pagesResponse.data.length > 0) {
        // Get page insights for the first page
        const pageId = pagesResponse.data[0].id;
        const pageAccessToken = pagesResponse.data[0].access_token;
        
        fetchPageInsights(pageId, pageAccessToken);
      }
    });
  });
}

// Fetch page insights
function fetchPageInsights(pageId, accessToken) {
  // Get page info
  FB.api(`/${pageId}`, { 
    fields: 'name,followers_count,fan_count' 
  }, function(pageResponse) {
    console.log('Page info:', pageResponse);
    
    // Get page insights (last 30 days)
    FB.api(`/${pageId}/insights`, {
      metric: 'page_impressions,page_reach,page_engaged_users,page_post_engagements',
      period: 'day',
      since: Math.floor((Date.now() - 30 * 24 * 60 * 60 * 1000) / 1000),
      until: Math.floor(Date.now() / 1000)
    }, function(insightsResponse) {
      console.log('Page insights:', insightsResponse);
      
      // Update your dashboard with real data
      updateDashboardWithFacebookData(pageResponse, insightsResponse);
    });
  });
}

// Update dashboard with real Facebook data
function updateDashboardWithFacebookData(pageData, insightsData) {
  // Find the Facebook card specifically
  const cards = document.querySelectorAll('.platform-card');
  const facebookCard = Array.from(cards).find(card => 
    card.textContent.includes('Facebook')
  );
  
  if (facebookCard && pageData) {
    facebookCard.innerHTML = `
      <div class="platform-header">
        <h3>${pageData.name}</h3>
        <span class="badge">${formatNumber(pageData.followers_count || pageData.fan_count || 0)} followers</span>
      </div>
      <div class="platform-stats">
        <div class="stat">
          <span class="stat-label">Posts</span>
          <span class="stat-value">Real Data</span>
        </div>
        <div class="stat">
          <span class="stat-label">Reach</span>
          <span class="stat-value">${formatNumber(insightsData.data?.[0]?.values?.[0]?.value || 0)}</span>
        </div>
        <div class="stat">
          <span class="stat-label">Engagement</span>
          <span class="stat-value">${formatNumber(insightsData.data?.[2]?.values?.[0]?.value || 0)}</span>
        </div>
      </div>
    `;
  }
}

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', function() {
    createPlatformCards();
    
    // Add Facebook login button event
    const loginBtn = document.getElementById('fb-login-btn');
    if (loginBtn) {
        loginBtn.addEventListener('click', facebookLogin);
    }
    
    console.log('Social Media Analytics Dashboard loaded!');
});