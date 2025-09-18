'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { 
  AlertTriangle, 
  CheckCircle, 
  Info, 
  XCircle, 
  FileText,
  RefreshCw,
  Clock,
  Database,
  Activity
} from 'lucide-react';

interface TrackedFile {
  name: string;
  status: 'unchanged' | 'modified' | 'added' | 'removed';
  lastModified: string;
  size: string;
  hash: string;
}

interface ChangeEvent {
  id: string;
  fileName: string;
  changeType: 'modified' | 'added' | 'removed';
  timestamp: string;
  timeAgo: string;
  description: string;
  icon: string;
  color: string;
}

const ChangeTrackerMock = () => {
  const [trackedFiles, setTrackedFiles] = useState<TrackedFile[]>([
    {
      name: 'NAMASTE.csv',
      status: 'modified',
      lastModified: '2 minutes ago',
      size: '8.2 KB',
      hash: 'a1b2c3d4...'
    },
    {
      name: 'SimpleTabulation-ICD-11-MMS-en.txt',
      status: 'unchanged',
      lastModified: '1 hour ago',
      size: '2.1 MB',
      hash: 'e5f6g7h8...'
    },
    {
      name: 'icd10code.txt',
      status: 'unchanged',
      lastModified: '3 hours ago',
      size: '1.8 MB',
      hash: 'i9j0k1l2...'
    }
  ]);

  const [changeEvents, setChangeEvents] = useState<ChangeEvent[]>([
    {
      id: '1',
      fileName: 'NAMASTE.csv',
      changeType: 'modified',
      timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
      timeAgo: '2 minutes ago',
      description: 'Added new traditional medicine mappings',
      icon: '⚠️',
      color: 'text-yellow-600'
    },
    {
      id: '2',
      fileName: 'SimpleTabulation-ICD-11-MMS-en.txt',
      changeType: 'modified',
      timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      timeAgo: '1 hour ago',
      description: 'Updated ICD-11 code descriptions',
      icon: '📄',
      color: 'text-blue-600'
    },
    {
      id: '3',
      fileName: 'icd10code.txt',
      changeType: 'added',
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      timeAgo: '3 hours ago',
      description: 'Initial ICD-10 code import',
      icon: '✅',
      color: 'text-green-600'
    }
  ]);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastChecked, setLastChecked] = useState(new Date());

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'modified':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'added':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'removed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <CheckCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'modified':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'added':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'removed':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const simulateRefresh = async () => {
    setIsRefreshing(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Simulate finding a new change occasionally
    if (Math.random() < 0.4) {
      const newEvent: ChangeEvent = {
        id: Date.now().toString(),
        fileName: 'NAMASTE.csv',
        changeType: 'modified',
        timestamp: new Date().toISOString(),
        timeAgo: 'just now',
        description: 'Updated traditional medicine definitions',
        icon: '🔄',
        color: 'text-blue-600'
      };
      
      setChangeEvents(prev => [newEvent, ...prev]);
      
      // Update file status
      setTrackedFiles(prev => 
        prev.map(file => 
          file.name === 'NAMASTE.csv' 
            ? { ...file, status: 'modified', lastModified: 'just now' }
            : file
        )
      );
    }
    
    setLastChecked(new Date());
    setIsRefreshing(false);
  };

  const simulateFileChange = (fileName: string, changeType: 'modified' | 'added' | 'removed') => {
    const newEvent: ChangeEvent = {
      id: Date.now().toString(),
      fileName,
      changeType,
      timestamp: new Date().toISOString(),
      timeAgo: 'just now',
      description: `Simulated ${changeType} change`,
      icon: changeType === 'modified' ? '⚠️' : changeType === 'added' ? '✅' : '❌',
      color: changeType === 'modified' ? 'text-yellow-600' : changeType === 'added' ? 'text-green-600' : 'text-red-600'
    };
    
    setChangeEvents(prev => [newEvent, ...prev]);
    
    setTrackedFiles(prev => 
      prev.map(file => 
        file.name === fileName 
          ? { ...file, status: changeType, lastModified: 'just now' }
          : file
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Database className="h-6 w-6 text-blue-600" />
          <div>
            <h2 className="text-xl font-semibold">Data Change Tracker</h2>
            <p className="text-sm text-gray-600">Monitor ICD-11 and NAMASTE data changes</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={simulateRefresh}
            disabled={isRefreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            {isRefreshing ? 'Checking...' : 'Check Now'}
          </Button>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Files</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{trackedFiles.length}</div>
            <p className="text-xs text-gray-500">Monitored files</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Changes Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{changeEvents.length}</div>
            <p className="text-xs text-gray-500">Recent changes</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Last Checked</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm font-medium">{lastChecked.toLocaleTimeString()}</div>
            <p className="text-xs text-gray-500">Auto-refresh enabled</p>
          </CardContent>
        </Card>
      </div>

      {/* Tracked Files */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Tracked Files
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {trackedFiles.map((file, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getStatusIcon(file.status)}
                  <div>
                    <div className="font-medium">{file.name}</div>
                    <div className="text-sm text-gray-500">
                      {file.size} • Modified {file.lastModified}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={getStatusColor(file.status)}>
                    {file.status}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => simulateFileChange(file.name, 'modified')}
                  >
                    Simulate Change
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Change Events */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Recent Changes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-64">
            <div className="space-y-3">
              {changeEvents.map((event) => (
                <div key={event.id} className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50">
                  <div className="text-lg">{event.icon}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{event.fileName}</span>
                      <Badge variant="outline" className="text-xs">
                        {event.changeType}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{event.description}</p>
                    <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                      <Clock className="h-3 w-3" />
                      {event.timeAgo}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Demo Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Demo Controls</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => simulateFileChange('NAMASTE.csv', 'modified')}
            >
              Simulate NAMASTE Change
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => simulateFileChange('SimpleTabulation-ICD-11-MMS-en.txt', 'modified')}
            >
              Simulate ICD-11 Change
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => simulateFileChange('icd10code.txt', 'added')}
            >
              Simulate New File
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setChangeEvents([])}
            >
              Clear Events
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ChangeTrackerMock;
